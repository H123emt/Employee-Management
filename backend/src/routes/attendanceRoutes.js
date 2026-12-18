import { Router } from 'express';
import * as attendanceController from '../controllers/attendanceController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();
router.use(authenticate);

router.post('/check-in', attendanceController.checkIn);
router.post('/check-out', attendanceController.checkOut);
router.get('/today', attendanceController.getToday);
router.get('/', attendanceController.getAttendance);
router.post('/manual', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), attendanceController.markManual);
router.get(
  '/report',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN, ROLES.DEPARTMENT_MANAGER),
  attendanceController.getMonthlyReport
);

export default router;
