import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { query } from '../../config/database';
import { createError } from '../../middleware/errorHandler';

// GET /api/marks/course/:courseId — lecturer views all student marks
export const getCourseMarks = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.params;

    const { rows } = await query(
      `SELECT sp.registration_number, sp.first_name, sp.last_name,
              ac.name as component, ac.max_marks, ac.weight_percent,
              m.marks_obtained, m.remarks, m.entered_at
       FROM course_enrollments ce
       JOIN student_profiles sp ON sp.user_id = ce.student_id
       LEFT JOIN assessment_components ac ON ac.course_id = ce.course_id
       LEFT JOIN marks m ON m.student_id = ce.student_id AND m.component_id = ac.id
       WHERE ce.course_id = $1 AND ce.status = 'active'
       ORDER BY sp.last_name, sp.first_name, ac.sort_order`,
      [courseId]
    );

    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// POST /api/marks — record or update a mark
export const upsertMark = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { student_id, course_id, component_id, marks_obtained, remarks } = req.body;

    if (!student_id || !course_id || !component_id || marks_obtained === undefined) {
      return next(createError('Missing required fields', 400));
    }

    // Validate component exists and get max marks
    const { rows: compRows } = await query(
      'SELECT * FROM assessment_components WHERE id = $1 AND course_id = $2',
      [component_id, course_id]
    );
    if (compRows.length === 0) return next(createError('Assessment component not found', 404));

    const component = compRows[0];
    if (parseFloat(marks_obtained) > parseFloat(component.max_marks)) {
      return next(createError(`Marks exceed maximum (${component.max_marks})`, 400));
    }

    const { rows } = await query(
      `INSERT INTO marks (student_id, course_id, component_id, marks_obtained, remarks, entered_by)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (student_id, component_id)
       DO UPDATE SET marks_obtained = $4, remarks = $5, entered_by = $6, updated_at = NOW()
       RETURNING *`,
      [student_id, course_id, component_id, marks_obtained, remarks, req.user!.id]
    );

    res.json({ success: true, data: rows[0], message: 'Mark recorded' });
  } catch (err) {
    next(err);
  }
};

// GET /api/marks/student/me — student views own marks
export const getMyMarks = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const studentId = req.user!.id;
    const { course_id } = req.query;

    let sql = `
      SELECT c.code, c.title, c.credit_units,
             ac.name as component, ac.max_marks, ac.weight_percent, ac.sort_order,
             m.marks_obtained, m.remarks,
             gs.status as grade_sheet_status, gs.published_at,
             sp.first_name as lecturer_first, sp.last_name as lecturer_last
      FROM course_enrollments ce
      JOIN courses c ON c.id = ce.course_id
      LEFT JOIN assessment_components ac ON ac.course_id = ce.course_id
      LEFT JOIN marks m ON m.student_id = ce.student_id AND m.component_id = ac.id
      LEFT JOIN grade_sheets gs ON gs.course_id = ce.course_id
      LEFT JOIN course_assignments ca ON ca.course_id = ce.course_id AND ca.is_active = true
      LEFT JOIN staff_profiles sp ON sp.user_id = ca.lecturer_id
      WHERE ce.student_id = $1 AND ce.status = 'active'
        AND (gs.status = 'published' OR gs.status IS NULL)
    `;
    const params: unknown[] = [studentId];

    if (course_id) {
      sql += ` AND ce.course_id = $2`;
      params.push(course_id);
    }

    sql += ' ORDER BY c.code, ac.sort_order';

    const { rows } = await query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// POST /api/marks/grade-sheet/:courseId/submit — lecturer submits grade sheet
export const submitGradeSheet = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.params;

    const { rows } = await query(
      `UPDATE grade_sheets
       SET status = 'submitted', submitted_at = NOW(), updated_at = NOW()
       WHERE course_id = $1 AND lecturer_id = $2 AND status = 'draft'
       RETURNING *`,
      [courseId, req.user!.id]
    );

    if (rows.length === 0) {
      // Create and immediately submit
      const { rows: newRows } = await query(
        `INSERT INTO grade_sheets (course_id, lecturer_id, status, submitted_at)
         SELECT $1, $2, 'submitted', NOW()
         WHERE NOT EXISTS (SELECT 1 FROM grade_sheets WHERE course_id = $1 AND status NOT IN ('draft'))
         RETURNING *`,
        [courseId, req.user!.id]
      );
      return res.json({ success: true, data: newRows[0], message: 'Grade sheet submitted for HOD review' });
    }

    res.json({ success: true, data: rows[0], message: 'Grade sheet submitted for HOD review' });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/marks/grade-sheet/:sheetId/approve — HOD approves
export const approveGradeSheet = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { sheetId } = req.params;
    const { action, comments } = req.body; // action: 'approve' | 'return'

    const newStatus = action === 'approve' ? 'approved' : 'returned';

    const { rows } = await query(
      `UPDATE grade_sheets
       SET status = $1, hod_reviewed_by = $2, hod_reviewed_at = NOW(),
           hod_comments = $3, updated_at = NOW()
       WHERE id = $4 AND status = 'submitted'
       RETURNING *`,
      [newStatus, req.user!.id, comments, sheetId]
    );

    if (rows.length === 0) return next(createError('Grade sheet not found or already processed', 404));

    res.json({ success: true, data: rows[0], message: `Grade sheet ${newStatus}` });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/marks/grade-sheet/:sheetId/publish — Registrar publishes
export const publishGradeSheet = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { sheetId } = req.params;

    const { rows } = await query(
      `UPDATE grade_sheets
       SET status = 'published', published_by = $1, published_at = NOW(), updated_at = NOW()
       WHERE id = $2 AND status = 'approved'
       RETURNING *`,
      [req.user!.id, sheetId]
    );

    if (rows.length === 0) return next(createError('Grade sheet not found or not yet approved', 404));

    res.json({ success: true, data: rows[0], message: 'Results published' });
  } catch (err) {
    next(err);
  }
};
