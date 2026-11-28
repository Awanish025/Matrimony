import { z } from 'zod';
import { Interest } from '../models/Interest.js';
import { Profile } from '../models/Profile.js';
import { Block } from '../models/Block.js';
import { MembershipPlan } from '../models/MembershipPlan.js';
import { Conversation } from '../models/Conversation.js';
import { ApiError } from '../utils/ApiError.js';
import { createNotification } from '../services/notificationDeliveryService.js';

export const sendInterestSchema = z.object({
  targetProfileId: z.string().trim().min(1, 'Target profile ID is required'),
  message: z.string().trim().max(500).optional().default(''),
});

export const respondInterestSchema = z.object({
  action: z.enum(['accept', 'reject']),
});

const PROFILE_SUMMARY_FIELDS =
  'profileCode displayName gender age height maritalStatus primaryPhoto subCommunity nativePlace motherTongue highestEducation occupation city state isVerified membershipTier lastActiveAt';

async function getDailyInterestLimit(tier) {
  const plan = await MembershipPlan.findOne({ code: tier || 'free' });
  if (plan) return plan.dailyInterestLimit;
  if (tier === 'royal') return 100;
  if (tier === 'gold') return 30;
  return 5;
}

export async function sendInterest(req, res, next) {
  try {
    const { targetProfileId, message } = req.validatedBody;
    const senderProfile = await Profile.findOne({ userId: req.user._id });
    if (!senderProfile) {
      return next(new ApiError(400, 'Please complete your basic profile before sending interests.'));
    }

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(targetProfileId);
    const targetProfile = await Profile.findOne(
      isObjectId ? { _id: targetProfileId } : { profileCode: targetProfileId }
    );
    if (!targetProfile || targetProfile.privacySettings?.profileVisible === false) {
      return next(new ApiError(404, 'Target profile not found or unavailable.'));
    }

    if (!targetProfile.userId) {
      return next(new ApiError(400, 'Target profile is not linked to an active member account.'));
    }

    if (String(targetProfile.userId) === String(req.user._id)) {
      return next(new ApiError(400, 'You cannot send an interest to your own profile.'));
    }

    const blocked = await Block.findOne({
      $or: [
        { blockerUserId: req.user._id, blockedUserId: targetProfile.userId },
        { blockerUserId: targetProfile.userId, blockedUserId: req.user._id },
      ],
    });
    if (blocked) {
      return next(new ApiError(403, 'Interaction is restricted with this user.'));
    }

    const existing = await Interest.findOne({
      senderUserId: req.user._id,
      receiverUserId: targetProfile.userId,
    });
    if (existing) {
      return next(
        new ApiError(
          409,
          `An interest request already exists with status "${existing.status}".`
        )
      );
    }

    const reverseExisting = await Interest.findOne({
      senderUserId: targetProfile.userId,
      receiverUserId: req.user._id,
      status: { $in: ['pending', 'accepted'] },
    });
    if (reverseExisting) {
      return next(
        new ApiError(
          409,
          reverseExisting.status === 'accepted'
            ? 'You are already mutually connected with this member.'
            : 'This member has already sent you an interest. Please respond in Received Interests.'
        )
      );
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todaySentCount = await Interest.countDocuments({
      senderUserId: req.user._id,
      createdAt: { $gte: startOfDay },
    });
    const dailyLimit = await getDailyInterestLimit(req.user.membershipTier);
    if (todaySentCount >= dailyLimit) {
      return next(
        new ApiError(
          429,
          `Daily limit of ${dailyLimit} interests reached for your ${req.user.membershipTier.toUpperCase()} plan.`
        )
      );
    }

    const interest = await Interest.create({
      senderUserId: req.user._id,
      receiverUserId: targetProfile.userId,
      senderProfileId: senderProfile._id,
      receiverProfileId: targetProfile._id,
      status: 'pending',
      message,
    });

    await createNotification({
      userId: targetProfile.userId,
      type: 'interest_received',
      title: 'New Matrimonial Interest Received',
      body: `${senderProfile.displayName} (${senderProfile.city}) expressed interest in your profile.`,
      link: '/interests',
      metadata: { interestId: String(interest._id), senderProfileCode: senderProfile.profileCode },
      io: req.app.get('io'),
    });

    return res.status(201).json({
      success: true,
      message: `Interest sent to ${targetProfile.displayName}.`,
      data: interest,
    });
  } catch (err) {
    return next(err);
  }
}

export async function respondToInterest(req, res, next) {
  try {
    const { id } = req.params;
    const { action } = req.validatedBody;

    const interest = await Interest.findById(id);
    if (!interest) {
      return next(new ApiError(404, 'Interest request not found.'));
    }

    if (String(interest.receiverUserId) !== String(req.user._id)) {
      return next(new ApiError(403, 'Only the recipient of an interest can accept or reject it.'));
    }

    if (interest.status !== 'pending') {
      return next(new ApiError(400, `Cannot respond: interest is already "${interest.status}".`));
    }

    interest.status = action === 'accept' ? 'accepted' : 'rejected';
    interest.respondedAt = new Date();
    await interest.save();

    if (action === 'accept') {
      const sortedIds = [String(interest.senderUserId), String(interest.receiverUserId)].sort();
      const participantKey = sortedIds.join(':');
      await Conversation.findOneAndUpdate(
        { participantKey },
        {
          $setOnInsert: {
            participants: sortedIds,
            participantKey,
            lastMessageText: 'Interest accepted — you can now start chatting!',
            lastMessageAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );

      const receiverProfile = await Profile.findById(interest.receiverProfileId);
      await createNotification({
        userId: interest.senderUserId,
        type: 'interest_accepted',
        title: 'Your Interest Was Accepted!',
        body: `${receiverProfile?.displayName || 'A Patel member'} accepted your interest. You can now message securely.`,
        link: '/messages',
        metadata: { interestId: String(interest._id) },
        io: req.app.get('io'),
      });
    }

    return res.status(200).json({
      success: true,
      message: action === 'accept' ? 'Interest accepted! Messaging is now unlocked.' : 'Interest declined.',
      data: interest,
    });
  } catch (err) {
    return next(err);
  }
}

export async function withdrawInterest(req, res, next) {
  try {
    const { id } = req.params;
    const interest = await Interest.findById(id);
    if (!interest) {
      return next(new ApiError(404, 'Interest request not found.'));
    }

    if (String(interest.senderUserId) !== String(req.user._id)) {
      return next(new ApiError(403, 'Only the sender can withdraw a sent interest.'));
    }

    if (interest.status !== 'pending') {
      return next(new ApiError(400, `Only pending interests can be withdrawn (current: ${interest.status}).`));
    }

    interest.status = 'withdrawn';
    interest.respondedAt = new Date();
    await interest.save();

    return res.status(200).json({
      success: true,
      message: 'Sent interest withdrawn.',
      data: interest,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getReceivedInterests(req, res, next) {
  try {
    const status = req.query.status;
    const query = { receiverUserId: req.user._id };
    if (status && ['pending', 'accepted', 'rejected'].includes(status)) {
      query.status = status;
    }

    const items = await Interest.find(query)
      .sort({ createdAt: -1 })
      .populate('senderProfileId', PROFILE_SUMMARY_FIELDS);

    return res.status(200).json({
      success: true,
      data: items,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getSentInterests(req, res, next) {
  try {
    const status = req.query.status;
    const query = { senderUserId: req.user._id };
    if (status && ['pending', 'accepted', 'rejected', 'withdrawn'].includes(status)) {
      query.status = status;
    }

    const items = await Interest.find(query)
      .sort({ createdAt: -1 })
      .populate('receiverProfileId', PROFILE_SUMMARY_FIELDS);

    return res.status(200).json({
      success: true,
      data: items,
    });
  } catch (err) {
    return next(err);
  }
}
