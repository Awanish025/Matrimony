import { Router } from 'express';
import {
  changePassword,
  changePasswordSchema,
  deleteAccount,
  deleteAccountSchema,
  forgotPassword,
  forgotPasswordSchema,
  getMe,
  login,
  loginSchema,
  logout,
  notificationPrefsSchema,
  register,
  registerSchema,
  resetPassword,
  resetPasswordSchema,
  sendOtp,
  sendOtpSchema,
  updateNotificationPreferences,
  verifyOtp,
  verifyOtpSchema,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authLimiter, otpLimiter } from '../middleware/rateLimitMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';

const router = Router();

router.post('/register', authLimiter, validateBody(registerSchema), register);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), resetPassword);

router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.post('/send-otp', protect, otpLimiter, validateBody(sendOtpSchema), sendOtp);
router.post('/verify-otp', protect, authLimiter, validateBody(verifyOtpSchema), verifyOtp);
router.put('/change-password', protect, validateBody(changePasswordSchema), changePassword);
router.put(
  '/notification-preferences',
  protect,
  validateBody(notificationPrefsSchema),
  updateNotificationPreferences
);
router.delete('/account', protect, validateBody(deleteAccountSchema), deleteAccount);

export default router;
