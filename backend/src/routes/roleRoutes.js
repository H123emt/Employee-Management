import { Router } from 'express';
import * as roleController from '../controllers/roleController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();
router.use(authenticate);

router.get('/permissions', roleController.getPermissionsCatalog);
router.get('/', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), roleController.listRoles);
router.post('/', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), roleController.createRole);
router.put('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), roleController.updateRole);
router.delete('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), roleController.deleteRole);

export default router;
