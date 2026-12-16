import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../../config/database';
import { PORTAL_ROLES, Role } from '../../config/constants';
import { createError } from '../../middleware/errorHandler';
import { AuthRequest } from '../../middleware/auth';

const signToken = (userId: string, role: Role, portal: string): string => {
  const secret = process.env.JWT_SECRET as string;
  const expiresIn = (process.env.JWT_EXPIRES_IN as string) || '7d';
  return jwt.sign({ userId, role, portal }, secret, { expiresIn } as jwt.SignOptions);
};

// POST /api/auth/login
export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { username, password, portal } = req.body as {
      username: string; password: string; portal: string;
    };

    if (!username || !password || !portal) {
      next(createError('Username, password and portal are required', 400));
      return;
    }

    const allowedPortals = ['student', 'staff', 'admin', 'it'];
    if (!allowedPortals.includes(portal)) {
      next(createError('Invalid portal', 400));
      return;
    }

    const { rows } = await query(
      `SELECT u.id, u.username, u.email, u.password_hash, u.is_active,
              r.name as role, r.display_name as role_display, r.portal as role_portal
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.username = $1 OR u.email = $1`,
      [username]
    );

    if (rows.length === 0) {
      next(createError('Invalid credentials', 401));
      return;
    }

    const user = rows[0];

    if (!user.is_active) {
      next(createError('Account is inactive. Contact the administrator.', 403));
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      next(createError('Invalid credentials', 401));
      return;
    }

    const allowedRoles: Role[] = PORTAL_ROLES[portal] || [];
    if (!allowedRoles.includes(user.role as Role)) {
      next(createError(`This account cannot access the ${portal} portal`, 403));
      return;
    }

    await query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    // Fetch profile
    let profile = null;
    if (user.role === 'student') {
      const { rows: p } = await query('SELECT * FROM student_profiles WHERE user_id = $1', [user.id]);
      profile = p[0] || null;
    } else {
      const { rows: p } = await query('SELECT * FROM staff_profiles WHERE user_id = $1', [user.id]);
      profile = p[0] || null;
    }

    const token = signToken(user.id, user.role, portal);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          roleDisplay: user.role_display,
          portal,
          profile,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
export const getMe = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;

    const { rows } = await query(
      `SELECT u.id, u.username, u.email, u.last_login,
              r.name as role, r.display_name as role_display, r.portal
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.id = $1`,
      [userId]
    );

    if (rows.length === 0) {
      next(createError('User not found', 404));
      return;
    }

    const user = rows[0];
    let profile = null;
    if (user.role === 'student') {
      const { rows: p } = await query('SELECT * FROM student_profiles WHERE user_id = $1', [userId]);
      profile = p[0] || null;
    } else {
      const { rows: p } = await query('SELECT * FROM staff_profiles WHERE user_id = $1', [userId]);
      profile = p[0] || null;
    }

    res.json({ success: true, data: { ...user, profile } });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/change-password
export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    const { currentPassword, newPassword } = req.body as {
      currentPassword: string; newPassword: string;
    };

    if (!currentPassword || !newPassword) {
      next(createError('Current and new password are required', 400));
      return;
    }

    if (newPassword.length < 8) {
      next(createError('Password must be at least 8 characters', 400));
      return;
    }

    const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [userId]);
    const isMatch = await bcrypt.compare(currentPassword, rows[0].password_hash);

    if (!isMatch) {
      next(createError('Current password is incorrect', 401));
      return;
    }

    const saltRounds = parseInt((process.env.BCRYPT_SALT_ROUNDS as string) || '12', 10);
    const newHash = await bcrypt.hash(newPassword, saltRounds);

    await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [newHash, userId]);

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
};
