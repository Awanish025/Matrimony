import { z } from 'zod';
import { User } from '../models/User.js';
import { Profile } from '../models/Profile.js';
import { Report } from '../models/Report.js';
import { Subscription } from '../models/Subscription.js';
import { MembershipPlan } from '../models/MembershipPlan.js';
import { ApiError } from '../utils/ApiError.js';
import { sanitizeUser } from '../utils/security.js';
import { createNotification } from '../services/notificationDeliveryService.js';

export const userStatusSchema = z.object({
  accountStatus: z.enum(['active', 'suspended']),
  suspensionReason: z.string().trim().max(250).optional().default(''),
});

export const verificationDecisionSchema = z.object({
  decision: z.enum(['approve', 'reject']),
  reason: z.string().trim().max(300).optional().default(''),
});

export const reportDecisionSchema = z.object({
  status: z.enum(['reviewing', 'resolved', 'dismissed']),
  adminNote: z.string().trim().max(500).optional().default(''),
  suspendTargetUser: z.boolean().optional().default(false),
});

export const updatePlanSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  tagline: z.string().trim().min(4).max(160).optional(),
  priceInr: z.coerce.number().min(0).max(500000).optional(),
  billingCycle: z.string().trim().min(2).max(40).optional(),
  dailyInterestLimit: z.coerce.number().int().min(1).max(1000).optional(),
  features: z.array(z.string().trim().min(2).max(160)).min(1).max(12).optional(),
  isPopular: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function getAdminStats(req, res, next) {
  try {
    const [
      totalUsers,
      maleProfiles,
      femaleProfiles,
      verifiedProfiles,
      pendingVerifications,
      openReports,
      activeSubscriptions,
      revenueAgg,
    ] = await Promise.all([
      User.countDocuments({ accountStatus: { $ne: 'deleted' } }),
      Profile.countDocuments({ gender: 'Male' }),
      Profile.countDocuments({ gender: 'Female' }),
      Profile.countDocuments({ isVerified: true }),
      Profile.countDocuments({ verificationStatus: 'pending' }),
      Report.countDocuments({ status: { $in: ['open', 'reviewing'] } }),
      Subscription.countDocuments({ status: 'active' }),
      Subscription.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: null, total: { $sum: '$amountInr' } } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        maleProfiles,
        femaleProfiles,
        verifiedProfiles,
        pendingVerifications,
        openReports,
        activeSubscriptions,
        totalRevenueInr: revenueAgg[0]?.total || 0,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminUsers(req, res, next) {
  try {
    const search = (req.query.search || '').trim();
    const status = req.query.status || '';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = { accountStatus: { $ne: 'deleted' } };
    if (status && ['active', 'suspended'].includes(status)) {
      filter.accountStatus = status;
    }
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { fullName: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    const userIds = users.map((u) => u._id);
    const profiles = await Profile.find({ userId: { $in: userIds } }).select(
      'userId profileCode isVerified verificationStatus isFeatured primaryPhoto photos'
    );
    const profileMap = new Map(profiles.map((p) => [String(p.userId), p]));

    return res.status(200).json({
      success: true,
      data: users.map((u) => ({
        ...sanitizeUser(u),
        profile: profileMap.get(String(u._id)) || null,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateUserAccountStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { accountStatus, suspensionReason } = req.validatedBody;

    if (String(id) === String(req.user._id)) {
      return next(new ApiError(400, 'Administrators cannot suspend their own account.'));
    }

    const user = await User.findById(id);
    if (!user || user.accountStatus === 'deleted') {
      return next(new ApiError(404, 'User not found.'));
    }

    user.accountStatus = accountStatus;
    user.suspensionReason = accountStatus === 'suspended' ? suspensionReason : '';
    if (accountStatus === 'suspended') {
      user.tokenVersion = (user.tokenVersion || 0) + 1;
    }
    await user.save();

    await Profile.findOneAndUpdate(
      { userId: user._id },
      { 'privacySettings.profileVisible': accountStatus === 'active' }
    );

    return res.status(200).json({
      success: true,
      message: `User account ${accountStatus === 'suspended' ? 'suspended' : 'reactivated'}.`,
      data: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getVerificationQueue(req, res, next) {
  try {
    const status = req.query.status || 'pending';
    const filter = status === 'all' ? {} : { verificationStatus: status };
    const profiles = await Profile.find(filter)
      .sort({ updatedAt: -1 })
      .limit(50)
      .populate('userId', 'fullName email mobile isEmailVerified isMobileVerified accountStatus');

    return res.status(200).json({
      success: true,
      data: profiles,
    });
  } catch (err) {
    return next(err);
  }
}

export async function decideVerification(req, res, next) {
  try {
    const { profileId } = req.params;
    const { decision, reason } = req.validatedBody;

    const profile = await Profile.findById(profileId);
    if (!profile) {
      return next(new ApiError(404, 'Profile not found.'));
    }

    const approved = decision === 'approve';
    profile.isVerified = approved;
    profile.verificationStatus = approved ? 'verified' : 'rejected';
    profile.verificationRejectionReason = approved ? '' : reason || 'Documentation unclear';
    await profile.save();

    if (profile.userId) {
      await createNotification({
        userId: profile.userId,
        type: approved ? 'verification_completed' : 'verification_rejected',
        title: approved ? 'Profile Verification Approved!' : 'Profile Verification Update',
        body: approved
          ? 'Your Patel Matrimony profile now displays the Trusted Verified badge.'
          : `Verification was not approved: ${profile.verificationRejectionReason}`,
        link: '/dashboard',
        io: req.app.get('io'),
      });
    }

    return res.status(200).json({
      success: true,
      message: approved ? 'Profile approved and verified.' : 'Verification request rejected.',
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function toggleFeaturedProfile(req, res, next) {
  try {
    const { profileId } = req.params;
    const profile = await Profile.findById(profileId);
    if (!profile) return next(new ApiError(404, 'Profile not found.'));

    profile.isFeatured = !profile.isFeatured;
    await profile.save();

    return res.status(200).json({
      success: true,
      message: profile.isFeatured ? 'Profile marked as Featured.' : 'Removed from Featured profiles.',
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function moderateRemovePhoto(req, res, next) {
  try {
    const { profileId } = req.params;
    const photoUrl = req.body?.photoUrl;
    if (typeof photoUrl !== 'string' || !photoUrl.trim()) {
      return next(new ApiError(400, 'photoUrl is required.'));
    }

    const profile = await Profile.findById(profileId);
    if (!profile) return next(new ApiError(404, 'Profile not found.'));

    const fallback = profile.gender === 'Male' ? '/images/groom-1.jpg' : '/images/bride-1.jpg';
    const remaining = (profile.photos || []).filter((p) => p !== photoUrl);
    profile.photos = remaining.length > 0 ? remaining : [fallback];
    if (profile.primaryPhoto === photoUrl) {
      profile.primaryPhoto = profile.photos[0];
    }
    await profile.save();

    if (profile.userId) {
      await createNotification({
        userId: profile.userId,
        type: 'moderation_notice',
        title: 'Profile Photo Removed by Moderation',
        body: 'One of your uploaded photos did not meet community photo guidelines and was removed.',
        link: '/profile/wizard',
        io: req.app.get('io'),
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Inappropriate photo removed.',
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminReports(req, res, next) {
  try {
    const status = req.query.status || '';
    const filter = status ? { status } : {};
    const reports = await Report.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('reporterUserId', 'fullName email')
      .populate('targetUserId', 'fullName email accountStatus')
      .populate('targetProfileId', 'profileCode displayName primaryPhoto');

    return res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (err) {
    return next(err);
  }
}

export async function resolveReport(req, res, next) {
  try {
    const { id } = req.params;
    const { status, adminNote, suspendTargetUser } = req.validatedBody;

    const report = await Report.findById(id);
    if (!report) return next(new ApiError(404, 'Report not found.'));

    report.status = status;
    report.adminNote = adminNote;
    report.reviewedBy = req.user._id;
    await report.save();

    if (suspendTargetUser && report.targetUserId) {
      await User.findByIdAndUpdate(report.targetUserId, {
        accountStatus: 'suspended',
        suspensionReason: adminNote || report.reason,
        $inc: { tokenVersion: 1 },
      });
      await Profile.findOneAndUpdate(
        { userId: report.targetUserId },
        { 'privacySettings.profileVisible': false }
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Report updated.',
      data: report,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateMembershipPlan(req, res, next) {
  try {
    const { code } = req.params;
    if (!['free', 'gold', 'royal'].includes(code)) {
      return next(new ApiError(400, 'Invalid membership plan code.'));
    }

    const plan = await MembershipPlan.findOneAndUpdate(
      { code },
      { $set: req.validatedBody },
      { new: true }
    );
    if (!plan) return next(new ApiError(404, 'Membership plan not found.'));

    return res.status(200).json({
      success: true,
      message: `Updated ${plan.name} plan settings.`,
      data: plan,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminSubscriptions(req, res, next) {
  try {
    const subscriptions = await Subscription.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('userId', 'fullName email membershipTier');

    return res.status(200).json({
      success: true,
      data: subscriptions,
    });
  } catch (err) {
    return next(err);
  }
}
