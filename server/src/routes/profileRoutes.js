import { Router } from 'express';
import {
  deleteProfilePhoto,
  getMyProfile,
  getUserDashboard,
  privacySchema,
  requestProfileVerification,
  setPrimaryPhoto,
  updatePrivacySettings,
  updateProfileStep,
  uploadProfilePhoto,
  verificationRequestSchema,
} from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { imageUploadMiddleware } from '../services/uploadService.js';

const router = Router();

router.use(protect);

router.get('/me', getMyProfile);
router.get('/dashboard', getUserDashboard);
router.put('/me/step/:step', updateProfileStep);
router.put('/me/privacy', validateBody(privacySchema), updatePrivacySettings);
router.post(
  '/me/request-verification',
  validateBody(verificationRequestSchema),
  requestProfileVerification
);
router.post(
  '/me/photos',
  uploadLimiter,
  imageUploadMiddleware.single('photo'),
  uploadProfilePhoto
);
router.put('/me/photos/primary', setPrimaryPhoto);
router.delete('/me/photos', deleteProfilePhoto);

export default router;
