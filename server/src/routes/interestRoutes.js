import { Router } from 'express';
import {
  getReceivedInterests,
  getSentInterests,
  respondInterestSchema,
  respondToInterest,
  sendInterest,
  sendInterestSchema,
  withdrawInterest,
} from '../controllers/interestController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.post('/', validateBody(sendInterestSchema), sendInterest);
router.get('/received', getReceivedInterests);
router.get('/sent', getSentInterests);
router.patch('/:id/respond', validateBody(respondInterestSchema), respondToInterest);
router.patch('/:id/withdraw', withdrawInterest);

export default router;
