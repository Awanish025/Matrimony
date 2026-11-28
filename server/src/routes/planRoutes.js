import { Router } from 'express';
import { getMembershipPlans } from '../controllers/planController.js';

const router = Router();
router.get('/', getMembershipPlans);

export default router;
