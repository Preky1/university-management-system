import { Router } from 'express';
import { createRequest, getRequests, getRequest, updateRequestStatus } from '../controllers/requests/requestController';
import { authenticate, requireRoles } from '../middleware/auth';
import { ROLES } from '../config/constants';

const router = Router();

router.use(authenticate);

router.post('/', requireRoles(ROLES.STUDENT), createRequest);
router.get('/', getRequests);
router.get('/:id', getRequest);
router.patch('/:id/status', requireRoles(
  ROLES.REGISTRAR, ROLES.HOD, ROLES.DEAN, ROLES.ACCOUNTANT,
  ROLES.STUDENT_AFFAIRS, ROLES.SUPER_ADMIN, ROLES.UNIVERSITY_ADMIN
), updateRequestStatus);

export default router;
