import { Router } from 'express';
import {
  getMyShortlists,
  getWhoShortlistedMe,
  toggleShortlist,
  toggleShortlistSchema,
} from '../controllers/shortlistController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getMyShortlists);
router.get('/who-shortlisted-me', getWhoShortlistedMe);
router.post('/toggle', validateBody(toggleShortlistSchema), toggleShortlist);

export default router;
