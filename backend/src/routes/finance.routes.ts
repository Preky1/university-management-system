import { Router } from 'express';
import {
  getInvoices, createInvoice, recordPayment, verifyPayment, getPayments
} from '../controllers/finance/financeController';
import { authenticate, requireRoles } from '../middleware/auth';
import { ROLES } from '../config/constants';

const router = Router();

router.use(authenticate);

router.get('/invoices', getInvoices);
router.post('/invoices', createInvoice);
router.get('/payments', getPayments);
router.post('/payments', requireRoles(ROLES.ACCOUNTANT, ROLES.FINANCE_MANAGER, ROLES.SUPER_ADMIN, ROLES.STUDENT), recordPayment);
router.patch('/payments/:id/verify', requireRoles(ROLES.ACCOUNTANT, ROLES.FINANCE_MANAGER), verifyPayment);

export default router;
