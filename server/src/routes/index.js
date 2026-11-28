import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import publicProfileRoutes from './publicProfileRoutes.js';
import interestRoutes from './interestRoutes.js';
import shortlistRoutes from './shortlistRoutes.js';
import messageRoutes from './messageRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import subscriptionRoutes from './subscriptionRoutes.js';
import adminRoutes from './adminRoutes.js';
import planRoutes from './planRoutes.js';
import contactRoutes from './contactRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/profiles', publicProfileRoutes);
router.use('/interests', interestRoutes);
router.use('/shortlists', shortlistRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/admin', adminRoutes);
router.use('/plans', planRoutes);
router.use('/contact', contactRoutes);

export default router;
