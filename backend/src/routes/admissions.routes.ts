import { Router } from 'express';
import {
  submitApplication,
  checkStatus,
  getApplications,
  updateApplicationStatus,
} from '../controllers/admissions/admissionsController';
import { authenticate, requireRoles } from '../middleware/auth';
import { ROLES } from '../config/constants';

const router = Router();

// Public routes — no login needed
router.post('/apply', submitApplication);
router.get('/status/:applicationNumber', checkStatus);

// Staff routes — Registrar and Admin
router.get(
  '/',
  authenticate,
  requireRoles(ROLES.REGISTRAR, ROLES.SUPER_ADMIN, ROLES.UNIVERSITY_ADMIN, ROLES.DEAN, ROLES.HOD),
  getApplications
);
router.patch(
  '/:id/status',
  authenticate,
  requireRoles(ROLES.REGISTRAR, ROLES.SUPER_ADMIN, ROLES.UNIVERSITY_ADMIN),
  updateApplicationStatus
);

export default router;
