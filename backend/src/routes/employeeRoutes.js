import { Router } from 'express';
import * as employeeController from '../controllers/employeeController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { uploadPhoto, uploadDocument } from '../utils/upload.js';
import { ROLES } from '../config/constants.js';

const router = Router();
router.use(authenticate);

router.get('/me', employeeController.getMyProfile);
router.get('/', employeeController.getEmployees);
router.get('/:id', employeeController.getEmployee);

router.post('/', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), employeeController.createEmployee);
router.put('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), employeeController.updateEmployee);
router.delete('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), employeeController.deleteEmployee);

router.post('/:id/photo', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), uploadPhoto.single('photo'), employeeController.uploadEmployeePhoto);
router.post(
  '/:id/documents',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN),
  uploadDocument.single('document'),
  employeeController.uploadEmployeeDocument
);

export default router;
