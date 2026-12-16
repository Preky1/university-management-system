import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../config/database';
import { PORTAL_ROLES, Role } from '../config/constants';

export interface AuthUser {
  id: string;
  username: string;
  role: Role;
  portal: string;
}

// Extend Express Request — keep all original properties (query, body, params, etc.)
export interface AuthRequest extends Request {
  user?: AuthUser;
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'No token provided' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET as string;
    const decoded = jwt.verify(token, secret) as { userId: string; role: Role; portal: string };

    // Verify user still exists and is active
    const { rows } = await query(
      `SELECT u.id, u.username, r.name as role, r.portal
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.id = $1 AND u.is_active = true`,
      [decoded.userId]
    );

    if (rows.length === 0) {
      res.status(401).json({ success: false, message: 'Account not found or inactive' });
      return;
    }

    req.user = {
      id: rows[0].id,
      username: rows[0].username,
      role: rows[0].role,
      portal: rows[0].portal,
    };

    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

export const requireRoles = (...roles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'Access denied: insufficient permissions' });
      return;
    }
    next();
  };
};

export const requirePortal = (portal: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }
    const allowedRoles: Role[] = PORTAL_ROLES[portal] || [];
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'Access denied: wrong portal for this account' });
      return;
    }
    next();
  };
};
