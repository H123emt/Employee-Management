import { Router } from 'express';
import * as recruitmentController from '../controllers/recruitmentController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { uploadResume } from '../utils/upload.js';
import { ROLES } from '../config/constants.js';

const router = Router();
router.use(authenticate);

router.get('/jobs', recruitmentController.getJobs);
router.post('/jobs', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), recruitmentController.createJob);
router.put('/jobs/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), recruitmentController.updateJob);
router.delete('/jobs/:id', authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN), recruitmentController.deleteJob);

router.get(
  '/candidates',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN, ROLES.DEPARTMENT_MANAGER),
  recruitmentController.getCandidates
);
router.post(
  '/candidates',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN),
  uploadResume.single('resume'),
  recruitmentController.createCandidate
);
router.put(
  '/candidates/:id/status',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN, ROLES.DEPARTMENT_MANAGER),
  recruitmentController.updateCandidateStatus
);

router.get(
  '/interviews',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN, ROLES.DEPARTMENT_MANAGER),
  recruitmentController.getInterviews
);
router.post(
  '/interviews',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN),
  recruitmentController.scheduleInterview
);
router.put(
  '/interviews/:id',
  authorize(ROLES.SUPER_ADMIN, ROLES.HR_ADMIN, ROLES.DEPARTMENT_MANAGER),
  recruitmentController.updateInterview
);

export default router;
