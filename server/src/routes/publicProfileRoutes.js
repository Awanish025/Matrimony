import { Router } from 'express';
import {
  getFeaturedProfiles,
  searchPublicProfiles,
  getPublicProfileById,
} from '../controllers/publicProfileController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/featured', getFeaturedProfiles);
router.get('/search', optionalAuth, searchPublicProfiles);
router.get('/:id', optionalAuth, getPublicProfileById);

export default router;
