import { Router } from 'express';
import { submitContactInquiry, contactSchema } from '../controllers/contactController.js';
import { validateBody } from '../middleware/validateMiddleware.js';

const router = Router();
router.post('/', validateBody(contactSchema), submitContactInquiry);

export default router;
