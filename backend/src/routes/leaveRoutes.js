import { Router } from 'express';
import * as leaveController from '../controllers/leaveController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();
router.use(authenticate);

router.post('/', leaveController.applyLeave);
router.get('/', leaveController.getLeaveRequests);
router.get('/balance', leaveController.getBalance);
router.put(
  '/:id/review',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN, ROLES.DEPARTMENT_MANAGER),
  leaveController.reviewLeave
);
router.put('/:id/cancel', leaveController.cancelLeave);

router.get('/holidays', leaveController.getHolidays);
router.post('/holidays', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), leaveController.createHoliday);
router.delete('/holidays/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), leaveController.deleteHoliday);

export default router;
