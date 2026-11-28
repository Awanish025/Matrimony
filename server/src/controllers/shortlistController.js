import { z } from 'zod';
import { Shortlist } from '../models/Shortlist.js';
import { Profile } from '../models/Profile.js';
import { Block } from '../models/Block.js';
import { ApiError } from '../utils/ApiError.js';

export const toggleShortlistSchema = z.object({
  targetProfileId: z.string().trim().min(1, 'Profile ID is required'),
});

const PROFILE_SUMMARY_FIELDS =
  'profileCode displayName gender age height maritalStatus primaryPhoto subCommunity nativePlace motherTongue highestEducation occupation city state isVerified membershipTier lastActiveAt';

export async function toggleShortlist(req, res, next) {
  try {
    const { targetProfileId } = req.validatedBody;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(targetProfileId);
    const targetProfile = await Profile.findOne(
      isObjectId ? { _id: targetProfileId } : { profileCode: targetProfileId }
    );

    if (!targetProfile || targetProfile.privacySettings?.profileVisible === false) {
      return next(new ApiError(404, 'Profile not found.'));
    }

    if (targetProfile.userId && String(targetProfile.userId) === String(req.user._id)) {
      return next(new ApiError(400, 'You cannot shortlist your own profile.'));
    }

    if (targetProfile.userId) {
      const blocked = await Block.findOne({
        $or: [
          { blockerUserId: req.user._id, blockedUserId: targetProfile.userId },
          { blockerUserId: targetProfile.userId, blockedUserId: req.user._id },
        ],
      });
      if (blocked) {
        return next(new ApiError(403, 'Cannot shortlist this profile.'));
      }
    }

    const existing = await Shortlist.findOne({
      userId: req.user._id,
      targetProfileId: targetProfile._id,
    });

    if (existing) {
      await existing.deleteOne();
      return res.status(200).json({
        success: true,
        shortlisted: false,
        message: `Removed ${targetProfile.displayName} from your shortlist.`,
      });
    }

    await Shortlist.create({
      userId: req.user._id,
      targetProfileId: targetProfile._id,
      targetUserId: targetProfile.userId || req.user._id,
    });

    return res.status(201).json({
      success: true,
      shortlisted: true,
      message: `Shortlisted ${targetProfile.displayName}.`,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMyShortlists(req, res, next) {
  try {
    const entries = await Shortlist.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('targetProfileId', PROFILE_SUMMARY_FIELDS);

    const profiles = entries
      .map((e) => e.targetProfileId)
      .filter(Boolean)
      .map((p) => ({
        ...p.toObject(),
        id: String(p._id),
      }));

    return res.status(200).json({
      success: true,
      data: profiles,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getWhoShortlistedMe(req, res, next) {
  try {
    if (req.user.membershipTier === 'free') {
      return next(
        new ApiError(
          403,
          'Seeing who shortlisted your profile is a Gold/Royal Premium feature. Upgrade your plan to unlock.'
        )
      );
    }

    const entries = await Shortlist.find({
      targetUserId: req.user._id,
      userId: { $ne: req.user._id },
    }).sort({ createdAt: -1 });

    const admirerUserIds = entries.map((e) => e.userId);
    const profiles = await Profile.find({
      userId: { $in: admirerUserIds },
      'privacySettings.profileVisible': { $ne: false },
    }).select(PROFILE_SUMMARY_FIELDS);

    return res.status(200).json({
      success: true,
      data: profiles.map((p) => ({ ...p.toObject(), id: String(p._id) })),
    });
  } catch (err) {
    return next(err);
  }
}
