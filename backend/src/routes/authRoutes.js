import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  createUserSchema,
  updateUserSchema,
} from '../validators/authValidator.js';
import { ROLES } from '../config/constants.js';

const router = Router();

router.post('/login', validate(loginSchema), authController.login);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
router.post('/forgot-password', validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), authController.resetPassword);
router.put(
  '/change-password',
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN),
  validate(changePasswordSchema),
  authController.changePassword
);

// Super Admin & HR Admin user management
router.get('/users', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), authController.listUsers);
router.post('/users', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), validate(createUserSchema), authController.createUser);
router.put('/users/:id', authenticate, authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), validate(updateUserSchema), authController.updateUser);

export default router;
