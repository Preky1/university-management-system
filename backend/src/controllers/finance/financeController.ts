import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { query } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { v4 as uuidv4 } from 'uuid';

// ---- INVOICES ----

// GET /api/finance/invoices — student or accountant
export const getInvoices = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { student_id, status, academic_year_id } = req.query;
    const userId = req.user!.id;
    const role = req.user!.role;

    // Students can only see their own invoices
    const targetId = role === 'student' ? userId : (student_id as string);

    let sql = `
      SELECT i.*, fc.name as fee_category_name, ay.name as academic_year_name,
             s.name as semester_name,
             sp.registration_number, sp.first_name, sp.last_name
      FROM invoices i
      LEFT JOIN fee_categories fc ON fc.id = i.fee_category_id
      LEFT JOIN academic_years ay ON ay.id = i.academic_year_id
      LEFT JOIN semesters s ON s.id = i.semester_id
      LEFT JOIN student_profiles sp ON sp.user_id = i.student_id
      WHERE 1=1
    `;
    const params: unknown[] = [];
    let idx = 1;

    if (targetId) { sql += ` AND i.student_id = $${idx++}`; params.push(targetId); }
    if (status) { sql += ` AND i.status = $${idx++}`; params.push(status); }
    if (academic_year_id) { sql += ` AND i.academic_year_id = $${idx++}`; params.push(academic_year_id); }

    sql += ' ORDER BY i.created_at DESC';

    const { rows } = await query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// POST /api/finance/invoices — generate invoice
export const createInvoice = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { student_id, fee_category_id, academic_year_id, semester_id, due_date } = req.body;
    const role = req.user!.role;

    // Students request their own invoice; accountants can create for any student
    const targetStudentId = role === 'student' ? req.user!.id : student_id;

    if (!fee_category_id || !academic_year_id) {
      return next(createError('fee_category_id and academic_year_id are required', 400));
    }

    // Get fee amount
    const { rows: feeRows } = await query(
      'SELECT * FROM fee_categories WHERE id = $1 AND is_active = true',
      [fee_category_id]
    );
    if (feeRows.length === 0) return next(createError('Fee category not found', 404));

    const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const { rows } = await query(
      `INSERT INTO invoices
         (invoice_number, student_id, fee_category_id, academic_year_id, semester_id,
          amount, due_date, generated_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING *`,
      [invoiceNumber, targetStudentId, fee_category_id, academic_year_id,
       semester_id, feeRows[0].amount, due_date, req.user!.id]
    );

    res.status(201).json({ success: true, data: rows[0], message: 'Invoice created' });
  } catch (err) {
    next(err);
  }
};

// ---- PAYMENTS ----

// POST /api/finance/payments — record payment
export const recordPayment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { invoice_id, amount, payment_method, payment_channel, transaction_id, payment_date, notes } = req.body;

    if (!invoice_id || !amount || !payment_method || !payment_date) {
      return next(createError('invoice_id, amount, payment_method and payment_date are required', 400));
    }

    const { rows: invoiceRows } = await query('SELECT * FROM invoices WHERE id = $1', [invoice_id]);
    if (invoiceRows.length === 0) return next(createError('Invoice not found', 404));

    const invoice = invoiceRows[0];
    if (invoice.status === 'paid') return next(createError('Invoice already fully paid', 400));

    const paymentRef = `PAY-${uuidv4().split('-')[0].toUpperCase()}`;

    const { rows } = await query(
      `INSERT INTO payments
         (payment_reference, invoice_id, student_id, amount, payment_method,
          payment_channel, transaction_id, payment_date, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [paymentRef, invoice_id, invoice.student_id, amount, payment_method,
       payment_channel, transaction_id, payment_date, notes]
    );

    // Update invoice amount_paid and status
    await query(
      `UPDATE invoices
       SET amount_paid = amount_paid + $1,
           status = CASE
             WHEN amount_paid + $1 >= amount THEN 'paid'
             WHEN amount_paid + $1 > 0 THEN 'partial'
             ELSE status
           END,
           updated_at = NOW()
       WHERE id = $2`,
      [amount, invoice_id]
    );

    res.status(201).json({ success: true, data: rows[0], message: 'Payment recorded' });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/finance/payments/:id/verify
export const verifyPayment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const { rows } = await query(
      `UPDATE payments
       SET status = 'verified', verified_by = $1, verified_at = NOW()
       WHERE id = $2 AND status = 'pending'
       RETURNING *`,
      [req.user!.id, id]
    );

    if (rows.length === 0) return next(createError('Payment not found or already verified', 404));
    res.json({ success: true, data: rows[0], message: 'Payment verified' });
  } catch (err) {
    next(err);
  }
};

// GET /api/finance/payments — payment history
export const getPayments = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { student_id, invoice_id } = req.query;
    const role = req.user!.role;
    const targetId = role === 'student' ? req.user!.id : (student_id as string);

    let sql = `
      SELECT p.*, i.invoice_number, fc.name as fee_name,
             sp.registration_number, sp.first_name, sp.last_name
      FROM payments p
      JOIN invoices i ON i.id = p.invoice_id
      LEFT JOIN fee_categories fc ON fc.id = i.fee_category_id
      LEFT JOIN student_profiles sp ON sp.user_id = p.student_id
      WHERE 1=1
    `;
    const params: unknown[] = [];
    let idx = 1;

    if (targetId) { sql += ` AND p.student_id = $${idx++}`; params.push(targetId); }
    if (invoice_id) { sql += ` AND p.invoice_id = $${idx++}`; params.push(invoice_id); }

    sql += ' ORDER BY p.payment_date DESC';

    const { rows } = await query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};
