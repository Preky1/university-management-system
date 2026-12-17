import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { AuthRequest } from '../../middleware/auth';

// POST /api/auth/forgot-password  — public, no auth needed
export const requestPasswordReset = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { username, email, full_name, reason, portal } = req.body as {
      username: string;
      email: string;
      full_name: string;
      reason: string;
      portal: string;
    };

    if (!username || !email) {
      next(createError('Username and email are required', 400));
      return;
    }

    // Verify user exists with matching username and email
    const { rows } = await query(
      `SELECT u.id, u.username, u.email, r.name as role, r.portal as role_portal
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.username = $1`,
      [username]
    );

    if (rows.length === 0) {
      // Don't reveal whether user exists — always return success
      res.json({
        success: true,
        message: 'If your account exists, a reset request has been submitted to IT Support.',
      });
      return;
    }

    const user = rows[0];

    // Check email matches (case-insensitive)
    if (user.email && email.toLowerCase() !== user.email.toLowerCase()) {
      // Still return success — don't reveal mismatch
      res.json({
        success: true,
        message: 'If your account exists, a reset request has been submitted to IT Support.',
      });
      return;
    }

    // Check if there's already a pending reset request for this user
    const { rows: existing } = await query(
      `SELECT id FROM password_reset_requests
       WHERE user_id = $1 AND status = 'pending'`,
      [user.id]
    );

    if (existing.length > 0) {
      res.json({
        success: true,
        message: 'You already have a pending reset request. IT Support will process it shortly.',
      });
      return;
    }

    // Create reset request
    await query(
      `INSERT INTO password_reset_requests
         (user_id, username, email, full_name, reason, portal, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending')`,
      [user.id, username, email, full_name || '', reason || 'No reason provided', portal || user.role_portal]
    );

    res.json({
      success: true,
      message: 'Password reset request submitted. IT Support will process it and you will be contacted.',
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/reset-requests — IT Support views all requests
export const getResetRequests = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = req.query as { status?: string };

    let sql = `
      SELECT prr.*, u.email as user_email, u.is_active,
             r.display_name as role_display, r.portal
      FROM password_reset_requests prr
      JOIN users u ON u.id = prr.user_id
      JOIN roles r ON r.id = u.role_id
      WHERE 1=1
    `;
    const params: unknown[] = [];
    let idx = 1;

    if (status) {
      sql += ` AND prr.status = $${idx++}`;
      params.push(status);
    }

    sql += ' ORDER BY prr.created_at DESC';

    const { rows } = await query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/auth/reset-requests/:id/approve — IT Support approves and sets temp password
export const approveResetRequest = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { temp_password, notes } = req.body as {
      temp_password: string;
      notes?: string;
    };

    if (!temp_password || temp_password.length < 6) {
      next(createError('Temporary password must be at least 6 characters', 400));
      return;
    }

    // Get the reset request
    const { rows: reqRows } = await query(
      `SELECT * FROM password_reset_requests WHERE id = $1 AND status = 'pending'`,
      [id]
    );

    if (reqRows.length === 0) {
      next(createError('Reset request not found or already processed', 404));
      return;
    }

    const resetReq = reqRows[0];
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10);
    const hash = await bcrypt.hash(temp_password, saltRounds);

    // Update user password
    await query(
      `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
      [hash, resetReq.user_id]
    );

    // Mark request as approved
    await query(
      `UPDATE password_reset_requests
       SET status = 'approved', processed_by = $1, processed_at = NOW(),
           temp_password_hint = $2, it_notes = $3
       WHERE id = $4`,
      [req.user!.id, `First ${temp_password.length} chars: ${temp_password.substring(0, 3)}...`, notes || '', id]
    );

    // Send notification to user
    await query(
      `INSERT INTO notifications (user_id, title, message, type, module)
       VALUES ($1, $2, $3, 'success', 'password_reset')`,
      [
        resetReq.user_id,
        'Password Reset Approved',
        `Your password reset request has been processed by IT Support. ${notes ? 'Note: ' + notes : 'Please login with your temporary password and change it immediately.'}`,
      ]
    );

    res.json({
      success: true,
      message: `Password reset approved. User ${resetReq.username} can now login with the temporary password.`,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/auth/reset-requests/:id/reject — IT Support rejects
export const rejectResetRequest = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { notes } = req.body as { notes: string };

    const { rows } = await query(
      `UPDATE password_reset_requests
       SET status = 'rejected', processed_by = $1, processed_at = NOW(), it_notes = $2
       WHERE id = $3 AND status = 'pending'
       RETURNING *`,
      [req.user!.id, notes || '', id]
    );

    if (rows.length === 0) {
      next(createError('Request not found or already processed', 404));
      return;
    }

    // Notify user
    await query(
      `INSERT INTO notifications (user_id, title, message, type, module)
       VALUES ($1, $2, $3, 'warning', 'password_reset')`,
      [
        rows[0].user_id,
        'Password Reset Request Rejected',
        `Your password reset request was not approved. ${notes ? 'Reason: ' + notes : 'Please contact IT Support directly.'}`,
      ]
    );

    res.json({ success: true, message: 'Reset request rejected.' });
  } catch (err) {
    next(err);
  }
};
