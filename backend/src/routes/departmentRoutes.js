import { Router } from 'express';
import * as departmentController from '../controllers/departmentController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();
router.use(authenticate);

router.get('/', departmentController.getDepartments);
router.post('/', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), departmentController.createDepartment);
router.put('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), departmentController.updateDepartment);
router.delete('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), departmentController.deleteDepartment);

router.get('/designations/all', departmentController.getDesignations);
router.post('/designations', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), departmentController.createDesignation);
router.put('/designations/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), departmentController.updateDesignation);
router.delete('/designations/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), departmentController.deleteDesignation);

export default router;
