import { Router } from 'express';
import {
  getCourses, getCourse, createCourse, assignLecturer, getMyCourses
} from '../controllers/academic/courseController';
import { authenticate, requireRoles } from '../middleware/auth';
import { ROLES } from '../config/constants';

const router = Router();

router.use(authenticate);

router.get('/', getCourses);
router.get('/my-courses', getMyCourses);
router.get('/:id', getCourse);
router.post('/', requireRoles(ROLES.HOD, ROLES.SUPER_ADMIN, ROLES.UNIVERSITY_ADMIN), createCourse);
router.post('/:id/assign-lecturer', requireRoles(ROLES.HOD, ROLES.DEAN, ROLES.SUPER_ADMIN), assignLecturer);

export default router;
