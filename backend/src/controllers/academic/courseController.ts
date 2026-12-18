import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { query } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { ROLES } from '../../config/constants';

// GET /api/courses  — list all courses (with filters)
export const getCourses = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { semester_id, academic_year_id, department_id, programme_id, status } = req.query;

    let sql = `
      SELECT c.*, 
             d.name as department_name, p.name as programme_name,
             s.name as semester_name, ay.name as academic_year_name,
             u.username as created_by_username,
             COUNT(ce.id) as enrollment_count
      FROM courses c
      LEFT JOIN departments d ON d.id = c.department_id
      LEFT JOIN programmes p ON p.id = c.programme_id
      LEFT JOIN semesters s ON s.id = c.semester_id
      LEFT JOIN academic_years ay ON ay.id = c.academic_year_id
      LEFT JOIN users u ON u.id = c.created_by
      LEFT JOIN course_enrollments ce ON ce.course_id = c.id AND ce.status = 'active'
      WHERE 1=1
    `;
    const params: unknown[] = [];
    let idx = 1;

    if (semester_id)      { sql += ` AND c.semester_id = $${idx++}`;      params.push(semester_id); }
    if (academic_year_id) { sql += ` AND c.academic_year_id = $${idx++}`; params.push(academic_year_id); }
    if (department_id)    { sql += ` AND c.department_id = $${idx++}`;    params.push(department_id); }
    if (programme_id)     { sql += ` AND c.programme_id = $${idx++}`;     params.push(programme_id); }
    if (status)           { sql += ` AND c.status = $${idx++}`;           params.push(status); }

    sql += ' GROUP BY c.id, d.name, p.name, s.name, ay.name, u.username ORDER BY c.code';

    const { rows } = await query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/courses/:id
export const getCourse = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { rows } = await query(
      `SELECT c.*, d.name as department_name, p.name as programme_name,
              s.name as semester_name, ay.name as academic_year_name
       FROM courses c
       LEFT JOIN departments d ON d.id = c.department_id
       LEFT JOIN programmes p ON p.id = c.programme_id
       LEFT JOIN semesters s ON s.id = c.semester_id
       LEFT JOIN academic_years ay ON ay.id = c.academic_year_id
       WHERE c.id = $1`,
      [id]
    );

    if (rows.length === 0) return next(createError('Course not found', 404));

    // Get assigned lecturers
    const { rows: lecturers } = await query(
      `SELECT ca.*, sp.first_name, sp.last_name, sp.staff_id
       FROM course_assignments ca
       JOIN users u ON u.id = ca.lecturer_id
       LEFT JOIN staff_profiles sp ON sp.user_id = ca.lecturer_id
       WHERE ca.course_id = $1 AND ca.is_active = true`,
      [id]
    );

    // Get assessment components
    const { rows: components } = await query(
      'SELECT * FROM assessment_components WHERE course_id = $1 ORDER BY sort_order',
      [id]
    );

    res.json({ success: true, data: { ...rows[0], lecturers, components } });
  } catch (err) {
    next(err);
  }
};

// POST /api/courses  — HOD creates course
export const createCourse = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      code, title, description, credit_units, department_id,
      programme_id, semester_id, academic_year_id, year_of_study,
    } = req.body;

    if (!code || !title || !department_id || !semester_id || !academic_year_id) {
      return next(createError('Required fields missing', 400));
    }

    const { rows } = await query(
      `INSERT INTO courses 
         (code, title, description, credit_units, department_id, programme_id, 
          semester_id, academic_year_id, year_of_study, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [code, title, description, credit_units || 3, department_id, programme_id,
       semester_id, academic_year_id, year_of_study || 1, req.user!.id]
    );

    res.status(201).json({ success: true, data: rows[0], message: 'Course created' });
  } catch (err) {
    next(err);
  }
};

// POST /api/courses/:id/assign-lecturer
export const assignLecturer = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { lecturer_id } = req.body;

    // Deactivate existing
    await query('UPDATE course_assignments SET is_active = false WHERE course_id = $1', [id]);

    const { rows } = await query(
      `INSERT INTO course_assignments (course_id, lecturer_id, assigned_by)
       VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING
       RETURNING *`,
      [id, lecturer_id, req.user!.id]
    );

    res.json({ success: true, data: rows[0], message: 'Lecturer assigned' });
  } catch (err) {
    next(err);
  }
};

// GET /api/courses/my-courses — student or lecturer
export const getMyCourses = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const role = req.user!.role;

    let rows;
    if (role === ROLES.STUDENT) {
      ({ rows } = await query(
        `SELECT c.*, ce.status as enrollment_status, ce.enrolled_at,
                d.name as department_name, s.name as semester_name,
                p.name as programme_name, f.name as faculty_name
         FROM courses c
         JOIN course_enrollments ce ON ce.course_id = c.id
         LEFT JOIN departments d ON d.id = c.department_id
         LEFT JOIN semesters s ON s.id = c.semester_id
         LEFT JOIN programmes p ON p.id = c.programme_id
         LEFT JOIN faculties f ON f.id = d.faculty_id
         WHERE ce.student_id = $1 AND ce.status = 'active'
         ORDER BY ce.enrolled_at DESC`,
        [userId]
      ));
    } else if (role === ROLES.LECTURER) {
      ({ rows } = await query(
        `SELECT c.*, ca.assigned_at,
                d.name as department_name, s.name as semester_name,
                COUNT(ce.id) as student_count
         FROM courses c
         JOIN course_assignments ca ON ca.course_id = c.id
         LEFT JOIN departments d ON d.id = c.department_id
         LEFT JOIN semesters s ON s.id = c.semester_id
         LEFT JOIN course_enrollments ce ON ce.course_id = c.id AND ce.status = 'active'
         WHERE ca.lecturer_id = $1 AND ca.is_active = true
         GROUP BY c.id, ca.assigned_at, d.name, s.name
         ORDER BY c.code`,
        [userId]
      ));
    } else {
      rows = [];
    }

    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};
