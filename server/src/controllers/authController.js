import crypto from 'node:crypto';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Profile } from '../models/Profile.js';
import { Interest } from '../models/Interest.js';
import { ApiError } from '../utils/ApiError.js';
import { getDbStatus } from '../config/db.js';
import { env } from '../config/env.js';
import {
  calculateAge,
  calculateProfileCompletion,
  comparePassword,
  generateOtp,
  generateRandomToken,
  hashPassword,
  sanitizeUser,
  sha256,
  signAccessToken,
} from '../utils/security.js';
import { sendEmail, sendSmsOtp } from '../services/notificationDeliveryService.js';

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  mobile: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{10,15}$/, 'Please provide a valid 10-15 digit mobile number'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be 72 characters or fewer')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  gender: z.enum(['Male', 'Female']),
  dateOfBirth: z.string().min(4, 'Date of birth is required'),
  accountType: z.enum(['Self', 'Parent', 'Guardian', 'Sibling']).default('Self'),
  isPatelCommunityConfirmed: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm Patel community membership to register.' }),
  }),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const sendOtpSchema = z.object({
  channel: z.enum(['email', 'mobile']),
});

export const verifyOtpSchema = z.object({
  channel: z.enum(['email', 'mobile']),
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  token: z.string().trim().min(16, 'Invalid reset token'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(72)
    .regex(/[A-Za-z]/, 'Password must include a letter')
    .regex(/[0-9]/, 'Password must include a number'),
});

export const notificationPrefsSchema = z.object({
  emailOnInterest: z.boolean().optional(),
  emailOnMessage: z.boolean().optional(),
  inAppProfileViews: z.boolean().optional(),
  inAppMarketing: z.boolean().optional(),
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Password confirmation is required to delete your account'),
});

function ensureDb(next) {
  if (!getDbStatus()) {
    next(new ApiError(503, 'Database unavailable. Please ensure MongoDB is connected.'));
    return false;
  }
  return true;
}

async function generateUniqueProfileCode() {
  for (let i = 0; i < 6; i += 1) {
    const code = `PM-${crypto.randomInt(2000, 99999)}`;
    const exists = await Profile.exists({ profileCode: code });
    if (!exists) return code;
  }
  return `PM-${Date.now().toString().slice(-6)}`;
}

async function createInitialProfile(userId, data, age) {
  const defaultPhoto = data.gender === 'Male' ? '/images/groom-1.jpg' : '/images/bride-1.jpg';
  const profileCode = await generateUniqueProfileCode();
  const initialProfileData = {
    userId,
    profileCode,
    profileCreatedBy: data.accountType,
    displayName: data.fullName,
    gender: data.gender,
    dateOfBirth: new Date(data.dateOfBirth),
    age,
    height: data.gender === 'Male' ? "5' 9\"" : "5' 4\"",
    heightInches: data.gender === 'Male' ? 69 : 64,
    maritalStatus: 'Never Married',
    primaryPhoto: defaultPhoto,
    photos: [defaultPhoto],
    subCommunity: 'Patel',
    nativePlace: 'Gujarat',
    motherTongue: 'Gujarati',
    religion: 'Hindu',
    highestEducation: 'Graduate',
    educationCategory: 'Engineering & Tech',
    occupation: 'Professional',
    city: 'Ahmedabad',
    state: 'Gujarat',
  };
  const completion = calculateProfileCompletion(initialProfileData);

  return Profile.create({
    ...initialProfileData,
    completedSteps: completion.completedSteps,
    completionPercentage: completion.percentage,
  });
}

function getDevOtpPreview(emailOtp, mobileOtp) {
  const hasEmailProvider = Boolean(env.resendApiKey || env.brevoApiKey || env.smtpHost);
  const isSmsConsoleMode = (env.smsProvider || 'console').toLowerCase() === 'console' || !env.smsApiKey;
  const preview = {
    ...(env.nodeEnv !== 'production' && !hasEmailProvider ? { emailOtp } : {}),
    ...(isSmsConsoleMode ? { mobileOtp } : {}),
  };
  return Object.keys(preview).length > 0 ? preview : null;
}

function dispatchRegistrationOtps(user, emailOtp, mobileOtp) {
  // Dispatch in the background so slow/unreachable SMTP or SMS gateways never
  // block the registration response after the user record has been created.
  Promise.allSettled([
    sendEmail({
      to: user.email,
      subject: 'Patel Matrimony - Email Verification OTP',
      text: `Namaste ${user.fullName}, your email verification OTP is ${emailOtp}. Valid for 10 minutes.`,
    }),
    sendSmsOtp({ mobile: user.mobile, otp: mobileOtp }),
  ]).then((results) => {
    for (const result of results) {
      if (result.status === 'rejected') {
        console.warn('[Register OTP Delivery Warning]', result.reason?.message || result.reason);
      }
    }
  });
}

export async function register(req, res, next) {
  try {
    if (!ensureDb(next)) return;
    const data = req.validatedBody;

    const age = calculateAge(data.dateOfBirth);
    if (age === null || age < 18 || age > 75) {
      return next(new ApiError(400, 'Candidate must be between 18 and 75 years old to register.'));
    }

    const emailOtp = generateOtp();
    const mobileOtp = generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    const devOtpPreview = getDevOtpPreview(emailOtp, mobileOtp);

    const existing = await User.findOne({ email: data.email }).select('+passwordHash');
    if (existing) {
      const canResumeUnverified =
        existing.accountStatus === 'active' &&
        !existing.isEmailVerified &&
        !existing.isMobileVerified &&
        (await comparePassword(data.password, existing.passwordHash));

      if (!canResumeUnverified) {
        return next(new ApiError(409, 'An account with this email address already exists.'));
      }

      existing.emailOtpHash = sha256(emailOtp);
      existing.emailOtpExpiresAt = otpExpiry;
      existing.mobileOtpHash = sha256(mobileOtp);
      existing.mobileOtpExpiresAt = otpExpiry;
      existing.otpAttempts = 0;
      await existing.save();

      const profile =
        (await Profile.findOne({ userId: existing._id })) ||
        (await createInitialProfile(existing._id, data, age));

      dispatchRegistrationOtps(existing, emailOtp, mobileOtp);

      const token = signAccessToken(existing);
      return res.status(200).json({
        success: true,
        message: 'Account found! Please verify your email/mobile OTP and complete your profile.',
        data: {
          token,
          user: sanitizeUser(existing),
          profile,
          ...(devOtpPreview ? { devOtpPreview } : {}),
        },
      });
    }

    const passwordHash = await hashPassword(data.password);
    const user = await User.create({
      fullName: data.fullName,
      email: data.email,
      mobile: data.mobile,
      passwordHash,
      gender: data.gender,
      dateOfBirth: new Date(data.dateOfBirth),
      accountType: data.accountType,
      isPatelCommunityConfirmed: true,
      role: 'user',
      membershipTier: 'free',
      accountStatus: 'active',
      emailOtpHash: sha256(emailOtp),
      emailOtpExpiresAt: otpExpiry,
      mobileOtpHash: sha256(mobileOtp),
      mobileOtpExpiresAt: otpExpiry,
      otpAttempts: 0,
    });

    let profile;
    try {
      profile = await createInitialProfile(user._id, data, age);
    } catch (profileErr) {
      await User.findByIdAndDelete(user._id).catch(() => {});
      throw profileErr;
    }

    dispatchRegistrationOtps(user, emailOtp, mobileOtp);

    const token = signAccessToken(user);
    return res.status(201).json({
      success: true,
      message: 'Account created! Please verify your email/mobile OTP and complete your profile.',
      data: {
        token,
        user: sanitizeUser(user),
        profile,
        ...(devOtpPreview ? { devOtpPreview } : {}),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    if (!ensureDb(next)) return;
    const { email, password } = req.validatedBody;

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    if (user.accountStatus === 'suspended') {
      return next(
        new ApiError(
          403,
          user.suspensionReason
            ? `Account suspended: ${user.suspensionReason}`
            : 'Your account is currently suspended.'
        )
      );
    }

    if (user.accountStatus === 'deleted') {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    user.lastActiveAt = new Date();
    await user.save();

    const profile = await Profile.findOneAndUpdate(
      { userId: user._id },
      { lastActiveAt: new Date() },
      { new: true }
    );

    const token = signAccessToken(user);

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      data: {
        token,
        user: sanitizeUser(user),
        profile,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res, next) {
  try {
    await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } });
    return res.status(200).json({
      success: true,
      message: 'Logged out securely from this session.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const profile = await Profile.findOne({ userId: req.user._id });
    return res.status(200).json({
      success: true,
      data: {
        user: sanitizeUser(req.user),
        profile,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function sendOtp(req, res, next) {
  try {
    const { channel } = req.validatedBody;
    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const update =
      channel === 'email'
        ? { emailOtpHash: sha256(otp), emailOtpExpiresAt: expiresAt, otpAttempts: 0 }
        : { mobileOtpHash: sha256(otp), mobileOtpExpiresAt: expiresAt, otpAttempts: 0 };

    await User.findByIdAndUpdate(req.user._id, update);

    try {
      if (channel === 'email') {
        await sendEmail({
          to: req.user.email,
          subject: 'Patel Matrimony - Verification Code',
          text: `Your Patel Matrimony verification code is ${otp}. It expires in 10 minutes.`,
        });
      } else {
        await sendSmsOtp({ mobile: req.user.mobile, otp });
      }
    } catch (deliveryErr) {
      const reason = deliveryErr?.message || 'Unknown delivery error';
      console.error(`[SendOTP:${channel}] Delivery failed:`, reason);
      let clientMsg = 'Unable to deliver SMS OTP right now. Please try again shortly.';
      if (channel === 'email') {
        clientMsg =
          env.resendApiKey || env.brevoApiKey
            ? `Email delivery failed: ${reason}`
            : 'SMTP connection failed or timed out. If hosted on Render Free Tier, outbound SMTP ports are blocked — configure BREVO_API_KEY or RESEND_API_KEY with a verified EMAIL_FROM/SMTP_FROM sender.';
      }
      return next(new ApiError(502, clientMsg));
    }

    const hasEmailProvider = Boolean(env.resendApiKey || env.brevoApiKey || env.smtpHost);
    const isSmsConsoleMode = (env.smsProvider || 'console').toLowerCase() === 'console' || !env.smsApiKey;
    const showDevPreview =
      channel === 'email'
        ? env.nodeEnv !== 'production' && !hasEmailProvider
        : isSmsConsoleMode;

    return res.status(200).json({
      success: true,
      message:
        channel === 'mobile' && isSmsConsoleMode
          ? 'Mobile OTP generated in dev mode (no live SMS gateway configured).'
          : `OTP sent to your registered ${channel}.`,
      ...(showDevPreview ? { devOtpPreview: otp } : {}),
    });
  } catch (err) {
    return next(err);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const { channel, otp } = req.validatedBody;
    const user = await User.findById(req.user._id).select(
      '+emailOtpHash +emailOtpExpiresAt +mobileOtpHash +mobileOtpExpiresAt +otpAttempts'
    );

    if (!user) return next(new ApiError(404, 'User not found.'));

    if ((user.otpAttempts || 0) >= 5) {
      return next(new ApiError(429, 'Too many failed OTP attempts. Please request a new OTP.'));
    }

    const storedHash = channel === 'email' ? user.emailOtpHash : user.mobileOtpHash;
    const expiresAt = channel === 'email' ? user.emailOtpExpiresAt : user.mobileOtpExpiresAt;

    if (!storedHash || !expiresAt || expiresAt < new Date()) {
      return next(new ApiError(400, 'OTP has expired or was not requested. Please request a new one.'));
    }

    if (sha256(otp) !== storedHash) {
      user.otpAttempts = (user.otpAttempts || 0) + 1;
      await user.save();
      return next(new ApiError(400, 'Invalid OTP code. Please check and try again.'));
    }

    if (channel === 'email') {
      user.isEmailVerified = true;
      user.emailOtpHash = undefined;
      user.emailOtpExpiresAt = undefined;
    } else {
      user.isMobileVerified = true;
      user.mobileOtpHash = undefined;
      user.mobileOtpExpiresAt = undefined;
    }
    user.otpAttempts = 0;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `${channel === 'email' ? 'Email' : 'Mobile number'} verified successfully.`,
      data: { user: sanitizeUser(user) },
    });
  } catch (err) {
    return next(err);
  }
}

function resolveClientBaseUrl(req) {
  const configuredOrigins = env.clientUrl
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
  const requestOrigin = req.get?.('origin')?.trim().replace(/\/$/, '');
  if (requestOrigin && configuredOrigins.includes(requestOrigin)) {
    return requestOrigin;
  }
  return configuredOrigins[0] || 'http://localhost:5173';
}

export async function forgotPassword(req, res, next) {
  try {
    if (!ensureDb(next)) return;
    const { email } = req.validatedBody;
    const user = await User.findOne({ email, accountStatus: { $ne: 'deleted' } });

    let devResetToken;
    if (user) {
      const token = generateRandomToken();
      user.resetPasswordTokenHash = sha256(token);
      user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();

      const resetLink = `${resolveClientBaseUrl(req)}/reset-password?email=${encodeURIComponent(email)}&token=${token}`;
      sendEmail({
        to: user.email,
        subject: 'Patel Matrimony - Password Reset Request',
        text: `Use this link to reset your password (valid 15 minutes): ${resetLink}`,
      }).catch((mailErr) => {
        console.warn('[ForgotPassword Email Warning]', mailErr?.message || mailErr);
      });

      const hasEmailProvider = Boolean(env.resendApiKey || env.brevoApiKey || env.smtpHost);
      if (env.nodeEnv !== 'production' && !hasEmailProvider) {
        devResetToken = token;
      }
    }

    return res.status(200).json({
      success: true,
      message: 'If an account matches that email, a password reset link has been sent.',
      ...(devResetToken ? { devResetToken } : {}),
    });
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    if (!ensureDb(next)) return;
    const { email, token, newPassword } = req.validatedBody;
    const user = await User.findOne({ email }).select(
      '+resetPasswordTokenHash +resetPasswordExpiresAt'
    );

    if (
      !user ||
      !user.resetPasswordTokenHash ||
      !user.resetPasswordExpiresAt ||
      user.resetPasswordExpiresAt < new Date() ||
      sha256(token) !== user.resetPasswordTokenHash
    ) {
      return next(new ApiError(400, 'Invalid or expired password reset token.'));
    }

    user.passwordHash = await hashPassword(newPassword);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successful. Please sign in with your new password.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.validatedBody;
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user) return next(new ApiError(404, 'User not found.'));

    const valid = await comparePassword(currentPassword, user.passwordHash);
    if (!valid) {
      return next(new ApiError(401, 'Current password is incorrect.'));
    }

    user.passwordHash = await hashPassword(newPassword);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const freshToken = signAccessToken(user);

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
      data: { token: freshToken },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateNotificationPreferences(req, res, next) {
  try {
    const prefs = req.validatedBody;
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          'notificationPreferences.emailOnInterest':
            prefs.emailOnInterest ?? req.user.notificationPreferences?.emailOnInterest ?? true,
          'notificationPreferences.emailOnMessage':
            prefs.emailOnMessage ?? req.user.notificationPreferences?.emailOnMessage ?? true,
          'notificationPreferences.inAppProfileViews':
            prefs.inAppProfileViews ?? req.user.notificationPreferences?.inAppProfileViews ?? true,
          'notificationPreferences.inAppMarketing':
            prefs.inAppMarketing ?? req.user.notificationPreferences?.inAppMarketing ?? false,
        },
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Notification preferences saved.',
      data: { user: sanitizeUser(updated) },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    const { password } = req.validatedBody;
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user) return next(new ApiError(404, 'User not found.'));

    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      return next(new ApiError(401, 'Incorrect password. Account deletion cancelled.'));
    }

    user.accountStatus = 'deleted';
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    user.email = `deleted_${String(user._id)}@deleted.local`;
    await user.save();

    await Promise.all([
      Profile.findOneAndUpdate(
        { userId: user._id },
        {
          'privacySettings.profileVisible': false,
          isFeatured: false,
        }
      ),
      Interest.updateMany(
        {
          $or: [{ senderUserId: user._id }, { receiverUserId: user._id }],
          status: 'pending',
        },
        { status: 'withdrawn' }
      ),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Your Patel Matrimony account has been deleted.',
    });
  } catch (err) {
    return next(err);
  }
}
