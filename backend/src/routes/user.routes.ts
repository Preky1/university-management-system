import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, requireRoles, AuthRequest } from '../middleware/auth';
import { query } from '../config/database';
import bcrypt from 'bcryptjs';
import { createError } from '../middleware/errorHandler';
import { ROLES } from '../config/constants';

const router = Router();

router.use(authenticate);

// GET /api/users — admin lists all users
router.get(
  '/',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.UNIVERSITY_ADMIN, ROLES.IT_SUPPORT),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { role, portal, is_active } = req.query as Record<string, string>;
      let sql = `
        SELECT u.id, u.username, u.email, u.is_active, u.last_login, u.created_at,
               r.name as role, r.display_name as role_display, r.portal
        FROM users u
        JOIN roles r ON r.id = u.role_id
        WHERE 1=1
      `;
      const params: unknown[] = [];
      let idx = 1;
      if (role)      { sql += ` AND r.name = $${idx++}`;    params.push(role); }
      if (portal)    { sql += ` AND r.portal = $${idx++}`;  params.push(portal); }
      if (is_active !== undefined) {
        sql += ` AND u.is_active = $${idx++}`;
        params.push(is_active === 'true');
      }
      sql += ' ORDER BY u.created_at DESC';
      const { rows } = await query(sql, params);
      res.json({ success: true, data: rows });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/users — create a new user
router.post(
  '/',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.UNIVERSITY_ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username, email, password, role_id } = req.body as {
        username: string; email: string; password: string; role_id: string;
      };

      if (!username || !password || !role_id) {
        return next(createError('username, password and role_id are required', 400));
      }

      const saltRounds = parseInt((process.env.BCRYPT_SALT_ROUNDS as string) || '12', 10);
      const hash = await bcrypt.hash(password, saltRounds);

      const { rows } = await query(
        `INSERT INTO users (username, email, password_hash, role_id)
         VALUES ($1, $2, $3, $4)
         RETURNING id, username, email, is_active, created_at`,
        [username, email, hash, role_id]
      );
      res.status(201).json({ success: true, data: rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/users/:id/toggle-active
router.patch(
  '/:id/toggle-active',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.UNIVERSITY_ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { rows } = await query(
        `UPDATE users SET is_active = NOT is_active WHERE id = $1 RETURNING id, username, is_active`,
        [id]
      );
      if (rows.length === 0) return next(createError('User not found', 404));
      res.json({ success: true, data: rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/users/roles — list all roles (must be before /:id routes)
router.get('/roles', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const { rows } = await query('SELECT * FROM roles ORDER BY portal, display_name');
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

export default router;
