import { Router } from 'express';
import * as performanceController from '../controllers/performanceController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();
router.use(authenticate);

router.get('/', performanceController.getReviews);
router.post(
  '/',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN, ROLES.DEPARTMENT_MANAGER),
  performanceController.createReview
);
router.put('/:id', performanceController.updateReview);

export default router;
