import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { query } from '../../config/database';
import { createError } from '../../middleware/errorHandler';

const REQUEST_TYPES = [
  'course_enrollment', 'course_transfer', 'transcript', 'fee_statement',
  'payment_verification', 'results_inquiry', 'marks_correction',
  'id_replacement', 'registration_assistance', 'deferment',
  'accommodation', 'other',
];

// POST /api/requests — student submits a request
export const createRequest = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { request_type, subject, description, assigned_office } = req.body;

    if (!request_type || !subject) {
      return next(createError('request_type and subject are required', 400));
    }

    if (!REQUEST_TYPES.includes(request_type)) {
      return next(createError('Invalid request type', 400));
    }

    const refNumber = `REQ-${Date.now()}-${Math.floor(Math.random() * 100)}`;

    const { rows } = await query(
      `INSERT INTO requests
         (reference_number, student_id, request_type, subject, description, assigned_office)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING *`,
      [refNumber, req.user!.id, request_type, subject, description, assigned_office || null]
    );

    // Log history
    await query(
      `INSERT INTO request_history (request_id, status, note, changed_by) VALUES ($1,'pending','Request submitted',$2)`,
      [rows[0].id, req.user!.id]
    );

    res.status(201).json({ success: true, data: rows[0], message: 'Request submitted successfully' });
  } catch (err) {
    next(err);
  }
};

// GET /api/requests — list requests
export const getRequests = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const role = req.user!.role;
    const userId = req.user!.id;
    const { status, type } = req.query;

    let sql = `
      SELECT r.*, sp.registration_number, sp.first_name, sp.last_name
      FROM requests r
      LEFT JOIN student_profiles sp ON sp.user_id = r.student_id
      WHERE 1=1
    `;
    const params: unknown[] = [];
    let idx = 1;

    // Students only see their own
    if (role === 'student') { sql += ` AND r.student_id = $${idx++}`; params.push(userId); }
    if (status) { sql += ` AND r.status = $${idx++}`; params.push(status); }
    if (type)   { sql += ` AND r.request_type = $${idx++}`; params.push(type); }

    sql += ' ORDER BY r.created_at DESC';

    const { rows } = await query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/requests/:id
export const getRequest = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { rows } = await query(
      `SELECT r.*, sp.registration_number, sp.first_name, sp.last_name
       FROM requests r
       LEFT JOIN student_profiles sp ON sp.user_id = r.student_id
       WHERE r.id = $1`,
      [id]
    );
    if (rows.length === 0) return next(createError('Request not found', 404));

    const { rows: history } = await query(
      `SELECT rh.*, u.username as changed_by_username
       FROM request_history rh
       LEFT JOIN users u ON u.id = rh.changed_by
       WHERE rh.request_id = $1
       ORDER BY rh.changed_at`,
      [id]
    );

    res.json({ success: true, data: { ...rows[0], history } });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/requests/:id/status — staff updates status
export const updateRequestStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, response } = req.body;

    const validStatuses = ['under_review', 'approved', 'rejected', 'returned', 'completed'];
    if (!validStatuses.includes(status)) {
      return next(createError('Invalid status', 400));
    }

    const { rows } = await query(
      `UPDATE requests
       SET status = $1, response = $2, responded_by = $3,
           responded_at = NOW(), updated_at = NOW(),
           completed_at = CASE WHEN $1 = 'completed' THEN NOW() ELSE NULL END
       WHERE id = $4
       RETURNING *`,
      [status, response, req.user!.id, id]
    );

    if (rows.length === 0) return next(createError('Request not found', 404));

    await query(
      `INSERT INTO request_history (request_id, status, note, changed_by) VALUES ($1,$2,$3,$4)`,
      [id, status, response, req.user!.id]
    );

    res.json({ success: true, data: rows[0], message: `Request ${status}` });
  } catch (err) {
    next(err);
  }
};
