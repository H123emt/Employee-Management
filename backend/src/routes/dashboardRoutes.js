import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();
router.use(authenticate);

router.get('/stats', dashboardController.getDashboardStats);
router.get(
  '/reports',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN, ROLES.DEPARTMENT_MANAGER),
  dashboardController.getReportsAnalytics
);
router.get('/settings', dashboardController.getSettings);
router.put('/settings', authorize(ROLES.SUPER_ADMIN), dashboardController.updateSettings);
router.get('/audit-logs', authorize(ROLES.SUPER_ADMIN), dashboardController.getAuditLogs);

export default router;
