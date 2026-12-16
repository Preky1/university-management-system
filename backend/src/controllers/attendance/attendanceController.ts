import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { query } from '../../config/database';
import { createError } from '../../middleware/errorHandler';

// POST /api/attendance/sessions — lecturer opens a session
export const createSession = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { course_id, session_date, start_time, end_time, topic } = req.body;

    if (!course_id || !session_date) {
      return next(createError('course_id and session_date are required', 400));
    }

    const { rows } = await query(
      `INSERT INTO attendance_sessions (course_id, lecturer_id, session_date, start_time, end_time, topic)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [course_id, req.user!.id, session_date, start_time, end_time, topic]
    );

    // Auto-create absent records for all enrolled students
    await query(
      `INSERT INTO attendance_records (session_id, student_id, status)
       SELECT $1, ce.student_id, 'absent'
       FROM course_enrollments ce
       WHERE ce.course_id = $2 AND ce.status = 'active'
       ON CONFLICT DO NOTHING`,
      [rows[0].id, course_id]
    );

    res.status(201).json({ success: true, data: rows[0], message: 'Session created' });
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/sessions/:sessionId — get session with records
export const getSession = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { sessionId } = req.params;

    const { rows: sessions } = await query(
      `SELECT as2.*, c.title as course_title, c.code as course_code
       FROM attendance_sessions as2
       JOIN courses c ON c.id = as2.course_id
       WHERE as2.id = $1`,
      [sessionId]
    );
    if (sessions.length === 0) return next(createError('Session not found', 404));

    const { rows: records } = await query(
      `SELECT ar.*, sp.registration_number, sp.first_name, sp.last_name, sp.profile_photo_url
       FROM attendance_records ar
       JOIN student_profiles sp ON sp.user_id = ar.student_id
       WHERE ar.session_id = $1
       ORDER BY sp.last_name, sp.first_name`,
      [sessionId]
    );

    res.json({ success: true, data: { session: sessions[0], records } });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/attendance/records/:recordId — mark present/late/excused
export const updateRecord = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { recordId } = req.params;
    const { status, correction_reason } = req.body;

    const validStatuses = ['present', 'absent', 'late', 'excused'];
    if (!validStatuses.includes(status)) {
      return next(createError('Invalid attendance status', 400));
    }

    const { rows } = await query(
      `UPDATE attendance_records
       SET status = $1, correction_reason = $2, corrected_by = $3, corrected_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [status, correction_reason, req.user!.id, recordId]
    );

    if (rows.length === 0) return next(createError('Record not found', 404));
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// POST /api/attendance/rfid — RFID/NFC tap endpoint
export const rfidTap = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { rfid_uid, session_id } = req.body;

    if (!rfid_uid || !session_id) {
      return next(createError('rfid_uid and session_id are required', 400));
    }

    // Look up student by RFID
    const { rows: students } = await query(
      `SELECT sp.user_id, sp.registration_number, sp.first_name, sp.last_name, sp.rfid_card_active
       FROM student_profiles sp
       WHERE sp.rfid_card_uid = $1`,
      [rfid_uid]
    );

    if (students.length === 0) {
      return res.status(404).json({ success: false, message: 'Card not registered' });
    }

    const student = students[0];

    if (!student.rfid_card_active) {
      return res.status(403).json({ success: false, message: 'Card is deactivated' });
    }

    // Check session exists and is open
    const { rows: sessions } = await query(
      `SELECT * FROM attendance_sessions WHERE id = $1 AND status = 'open'`,
      [session_id]
    );
    if (sessions.length === 0) {
      return res.status(400).json({ success: false, message: 'Session not found or already closed' });
    }

    // Check student enrolled in that course
    const { rows: enrolled } = await query(
      `SELECT id FROM course_enrollments WHERE student_id = $1 AND course_id = $2 AND status = 'active'`,
      [student.user_id, sessions[0].course_id]
    );
    if (enrolled.length === 0) {
      return res.status(403).json({ success: false, message: 'Student not enrolled in this course' });
    }

    // Check for duplicate scan
    const { rows: existing } = await query(
      `SELECT * FROM attendance_records WHERE session_id = $1 AND student_id = $2`,
      [session_id, student.user_id]
    );

    if (existing.length > 0 && existing[0].status === 'present') {
      return res.status(409).json({ success: false, message: 'Already marked present', student });
    }

    // Mark present
    const { rows } = await query(
      `INSERT INTO attendance_records (session_id, student_id, status, scan_method, scan_timestamp)
       VALUES ($1, $2, 'present', 'rfid', NOW())
       ON CONFLICT (session_id, student_id)
       DO UPDATE SET status = 'present', scan_method = 'rfid', scan_timestamp = NOW()
       RETURNING *`,
      [session_id, student.user_id]
    );

    res.json({ success: true, data: rows[0], student, message: 'Attendance recorded' });
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/student/me — student views own attendance
export const getMyAttendance = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const studentId = req.user!.id;
    const { course_id } = req.query;

    let sql = `
      SELECT c.code, c.title,
             COUNT(ases.id) as total_sessions,
             COUNT(CASE WHEN ar.status = 'present' THEN 1 END) as present_count,
             COUNT(CASE WHEN ar.status = 'late' THEN 1 END) as late_count,
             COUNT(CASE WHEN ar.status = 'absent' THEN 1 END) as absent_count,
             ROUND(
               COUNT(CASE WHEN ar.status IN ('present','late') THEN 1 END) * 100.0 / NULLIF(COUNT(ases.id),0), 1
             ) as attendance_percentage
      FROM course_enrollments ce
      JOIN courses c ON c.id = ce.course_id
      LEFT JOIN attendance_sessions ases ON ases.course_id = ce.course_id
      LEFT JOIN attendance_records ar ON ar.session_id = ases.id AND ar.student_id = ce.student_id
      WHERE ce.student_id = $1 AND ce.status = 'active'
    `;
    const params: unknown[] = [studentId];

    if (course_id) { sql += ` AND ce.course_id = $2`; params.push(course_id); }
    sql += ' GROUP BY c.id, c.code, c.title ORDER BY c.code';

    const { rows } = await query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/attendance/sessions/:sessionId/close
export const closeSession = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { sessionId } = req.params;
    const { rows } = await query(
      `UPDATE attendance_sessions SET status = 'closed' WHERE id = $1 AND lecturer_id = $2 RETURNING *`,
      [sessionId, req.user!.id]
    );
    if (rows.length === 0) return next(createError('Session not found', 404));
    res.json({ success: true, data: rows[0], message: 'Session closed' });
  } catch (err) {
    next(err);
  }
};
