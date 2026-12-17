import { Router } from 'express';
import authRoutes from './auth.routes';
import courseRoutes from './course.routes';
import marksRoutes from './marks.routes';
import attendanceRoutes from './attendance.routes';
import financeRoutes from './finance.routes';
import requestRoutes from './request.routes';
import userRoutes from './user.routes';
import notificationRoutes from './notification.routes';

import admissionsRoutes from './admissions.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/courses', courseRoutes);
router.use('/marks', marksRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/finance', financeRoutes);
router.use('/requests', requestRoutes);
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admissions', admissionsRoutes);

export default router;
