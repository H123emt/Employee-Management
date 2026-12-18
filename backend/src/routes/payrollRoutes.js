import { Router } from 'express';
import * as payrollController from '../controllers/payrollController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();
router.use(authenticate);

router.get('/structures', payrollController.getSalaryStructures);
router.post('/structures', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), payrollController.upsertSalaryStructure);

router.get('/', payrollController.getPayrolls);
router.post('/generate', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), payrollController.generatePayroll);
router.put('/:id/pay', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), payrollController.markPaid);
router.get('/:id/payslip', payrollController.downloadPayslip);

export default router;
