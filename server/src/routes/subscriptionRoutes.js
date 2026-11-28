import { Router } from 'express';
import {
  createOrderSchema,
  createSubscriptionOrder,
  getMySubscription,
  verifyPaymentSchema,
  verifySubscriptionPayment,
} from '../controllers/subscriptionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/my', getMySubscription);
router.post('/create-order', validateBody(createOrderSchema), createSubscriptionOrder);
router.post('/verify', validateBody(verifyPaymentSchema), verifySubscriptionPayment);

export default router;
