import { Router } from 'express';
import {
  getCourseMarks, upsertMark, getMyMarks,
  submitGradeSheet, approveGradeSheet, publishGradeSheet
} from '../controllers/academic/marksController';
import { authenticate, requireRoles } from '../middleware/auth';
import { ROLES } from '../config/constants';

const router = Router();

router.use(authenticate);

router.get('/student/me', getMyMarks);
router.get('/course/:courseId', requireRoles(ROLES.LECTURER, ROLES.HOD, ROLES.DEAN, ROLES.REGISTRAR, ROLES.SUPER_ADMIN), getCourseMarks);
router.post('/', requireRoles(ROLES.LECTURER), upsertMark);
router.post('/grade-sheet/:courseId/submit', requireRoles(ROLES.LECTURER), submitGradeSheet);
router.patch('/grade-sheet/:sheetId/approve', requireRoles(ROLES.HOD), approveGradeSheet);
router.patch('/grade-sheet/:sheetId/publish', requireRoles(ROLES.REGISTRAR, ROLES.SUPER_ADMIN), publishGradeSheet);

export default router;
