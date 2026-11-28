import { Router } from 'express';
import {
  decideVerification,
  getAdminReports,
  getAdminStats,
  getAdminSubscriptions,
  getAdminUsers,
  getVerificationQueue,
  moderateRemovePhoto,
  reportDecisionSchema,
  resolveReport,
  toggleFeaturedProfile,
  updateMembershipPlan,
  updatePlanSchema,
  updateUserAccountStatus,
  userStatusSchema,
  verificationDecisionSchema,
} from '../controllers/adminController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';

const router = Router();

// Strictly authenticated administrators only
router.use(protect, requireRole('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAdminUsers);
router.patch('/users/:id/status', validateBody(userStatusSchema), updateUserAccountStatus);

router.get('/verifications', getVerificationQueue);
router.patch(
  '/verifications/:profileId',
  validateBody(verificationDecisionSchema),
  decideVerification
);

router.patch('/profiles/:profileId/featured', toggleFeaturedProfile);
router.delete('/profiles/:profileId/photo', moderateRemovePhoto);

router.get('/reports', getAdminReports);
router.patch('/reports/:id', validateBody(reportDecisionSchema), resolveReport);

router.put('/plans/:code', validateBody(updatePlanSchema), updateMembershipPlan);
router.get('/subscriptions', getAdminSubscriptions);

export default router;
