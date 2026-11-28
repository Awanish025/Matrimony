import { Router } from 'express';
import {
  blockUser,
  blockUserSchema,
  createReport,
  getBlockedUsers,
  getConversationMessages,
  getConversations,
  reportSchema,
  sendMessage,
  sendMessageSchema,
  unblockUser,
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/conversations', getConversations);
router.get('/conversations/:conversationId', getConversationMessages);
router.post('/send', validateBody(sendMessageSchema), sendMessage);

router.get('/blocks', getBlockedUsers);
router.post('/block', validateBody(blockUserSchema), blockUser);
router.delete('/block/:targetUserId', unblockUser);

router.post('/report', validateBody(reportSchema), createReport);

export default router;
