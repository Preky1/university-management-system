import { Router } from 'express';
import {
  createSession, getSession, updateRecord, rfidTap, getMyAttendance, closeSession
} from '../controllers/attendance/attendanceController';
import { authenticate, requireRoles } from '../middleware/auth';
import { ROLES } from '../config/constants';

const router = Router();

router.use(authenticate);

router.post('/sessions', requireRoles(ROLES.LECTURER), createSession);
router.patch('/sessions/:sessionId/close', requireRoles(ROLES.LECTURER), closeSession);
router.get('/sessions/:sessionId', getSession);
router.patch('/records/:recordId', requireRoles(ROLES.LECTURER, ROLES.HOD, ROLES.REGISTRAR), updateRecord);
router.post('/rfid', rfidTap);
router.get('/student/me', getMyAttendance);

export default router;
