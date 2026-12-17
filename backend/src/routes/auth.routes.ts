import { Router } from 'express';
import { login, getMe, changePassword } from '../controllers/auth/authController';
import {
  requestPasswordReset,
  getResetRequests,
  approveResetRequest,
  rejectResetRequest,
} from '../controllers/auth/passwordResetController';
import { authenticate, requireRoles } from '../middleware/auth';
import { ROLES } from '../config/constants';

const router = Router();

// Public
router.post('/login', login);
router.post('/forgot-password', requestPasswordReset);

// Authenticated
router.get('/me', authenticate, getMe);
router.patch('/change-password', authenticate, changePassword);

// IT Support only
router.get('/reset-requests', authenticate, requireRoles(ROLES.IT_SUPPORT, ROLES.SUPER_ADMIN), getResetRequests);
router.patch('/reset-requests/:id/approve', authenticate, requireRoles(ROLES.IT_SUPPORT, ROLES.SUPER_ADMIN), approveResetRequest);
router.patch('/reset-requests/:id/reject', authenticate, requireRoles(ROLES.IT_SUPPORT, ROLES.SUPER_ADMIN), rejectResetRequest);

export default router;
