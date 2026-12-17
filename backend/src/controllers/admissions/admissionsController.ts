import { Request, Response, NextFunction } from 'express';
import { query } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { v4 as uuidv4 } from 'uuid';

// POST /api/admissions/apply — public, no auth
export const submitApplication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      // Personal
      first_name, last_name, date_of_birth, gender, nationality,
      marital_status, place_of_birth, email, phone, emergency_phone,
      disabilities, id_passport_no, father_name, mother_name,
      country_of_residence, residence_place,
      // Academic
      institution_name, year_of_passing, combination,
      principal_passes, degree_cert_number, obtained_country,
      // Programme
      faculty, programme, department, time_study, admission_level,
      // How known
      how_known,
    } = req.body;

    if (!first_name || !last_name || !email || !programme || !admission_level) {
      next(createError('First name, last name, email, programme and admission level are required', 400));
      return;
    }

    // Generate application number: APP-YEAR-RANDOM
    const year = new Date().getFullYear();
    const random = Math.floor(10000 + Math.random() * 90000);
    const application_number = `APP-${year}-${random}`;

    const { rows } = await query(
      `INSERT INTO admission_applications (
        application_number, first_name, last_name, date_of_birth, gender,
        nationality, marital_status, place_of_birth, email, phone,
        emergency_phone, disabilities, id_passport_no, father_name, mother_name,
        country_of_residence, residence_place, institution_name, year_of_passing,
        combination, principal_passes, degree_cert_number, obtained_country,
        faculty, programme, department, time_study, admission_level, how_known,
        status
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,
        $20,$21,$22,$23,$24,$25,$26,$27,$28,$29,'pending'
      ) RETURNING application_number, id, status, created_at`,
      [
        application_number, first_name, last_name, date_of_birth, gender,
        nationality, marital_status, place_of_birth, email, phone,
        emergency_phone, disabilities, id_passport_no, father_name, mother_name,
        country_of_residence, residence_place, institution_name, year_of_passing,
        combination, principal_passes, degree_cert_number, obtained_country,
        faculty, programme, department, time_study, admission_level, how_known,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      data: {
        application_number: rows[0].application_number,
        status: rows[0].status,
        submitted_at: rows[0].created_at,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admissions/status/:applicationNumber — public
export const checkStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { applicationNumber } = req.params;

    const { rows } = await query(
      `SELECT application_number, first_name, last_name, email,
              programme, faculty, admission_level, status,
              status_message, reviewed_at, created_at
       FROM admission_applications
       WHERE application_number = $1`,
      [applicationNumber.toUpperCase()]
    );

    if (rows.length === 0) {
      next(createError('Application not found. Check your application number.', 404));
      return;
    }

    res.json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// GET /api/admissions — admin/registrar views all applications
export const getApplications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = req.query as { status?: string };

    let sql = `SELECT * FROM admission_applications WHERE 1=1`;
    const params: unknown[] = [];
    let idx = 1;

    if (status) { sql += ` AND status = $${idx++}`; params.push(status); }
    sql += ' ORDER BY created_at DESC';

    const { rows } = await query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admissions/:id/status — registrar updates status
export const updateApplicationStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, status_message } = req.body as { status: string; status_message?: string };

    const validStatuses = ['pending', 'under_review', 'accepted', 'rejected', 'waitlisted'];
    if (!validStatuses.includes(status)) {
      next(createError('Invalid status', 400));
      return;
    }

    const { rows } = await query(
      `UPDATE admission_applications
       SET status = $1, status_message = $2, reviewed_at = NOW()
       WHERE id = $3
       RETURNING application_number, first_name, last_name, status`,
      [status, status_message || '', id]
    );

    if (rows.length === 0) {
      next(createError('Application not found', 404));
      return;
    }

    res.json({ success: true, data: rows[0], message: `Application ${status}` });
  } catch (err) {
    next(err);
  }
};
