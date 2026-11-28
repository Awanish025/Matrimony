import { z } from 'zod';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { Interest } from '../models/Interest.js';
import { Block } from '../models/Block.js';
import { Report } from '../models/Report.js';
import { Profile } from '../models/Profile.js';
import { ApiError } from '../utils/ApiError.js';
import { createNotification } from '../services/notificationDeliveryService.js';

export const sendMessageSchema = z.object({
  recipientUserId: z.string().trim().min(1, 'Recipient is required'),
  content: z.string().trim().min(1, 'Message cannot be empty').max(2000),
});

export const blockUserSchema = z.object({
  targetUserId: z.string().trim().min(1, 'Target user ID is required'),
  reason: z.string().trim().max(250).optional().default(''),
});

export const reportSchema = z.object({
  targetType: z.enum(['profile', 'message', 'photo']),
  targetUserId: z.string().trim().optional(),
  targetProfileId: z.string().trim().optional(),
  targetMessageId: z.string().trim().optional(),
  reason: z.string().trim().min(3, 'Please specify a reason').max(120),
  details: z.string().trim().max(1000).optional().default(''),
});

async function assertCanCommunicate(userAId, userBId) {
  if (String(userAId) === String(userBId)) {
    throw new ApiError(400, 'Cannot message yourself.');
  }

  const blocked = await Block.findOne({
    $or: [
      { blockerUserId: userAId, blockedUserId: userBId },
      { blockerUserId: userBId, blockedUserId: userAId },
    ],
  });
  if (blocked) {
    throw new ApiError(403, 'Messaging is unavailable because one user has blocked the other.');
  }

  const acceptedInterest = await Interest.findOne({
    status: 'accepted',
    $or: [
      { senderUserId: userAId, receiverUserId: userBId },
      { senderUserId: userBId, receiverUserId: userAId },
    ],
  });

  if (!acceptedInterest) {
    throw new ApiError(
      403,
      'Messaging is only enabled after a mutual interest acceptance.'
    );
  }
}

export async function getConversations(req, res, next) {
  try {
    const conversations = await Conversation.find({ participants: req.user._id }).sort({
      lastMessageAt: -1,
    });

    const blocks = await Block.find({
      $or: [{ blockerUserId: req.user._id }, { blockedUserId: req.user._id }],
    });
    const blockedPeerIds = new Set(
      blocks.map((b) =>
        String(
          String(b.blockerUserId) === String(req.user._id) ? b.blockedUserId : b.blockerUserId
        )
      )
    );

    const peerIds = conversations
      .map((c) => c.participants.find((p) => String(p) !== String(req.user._id)))
      .filter(Boolean);

    const [peerProfiles, unreadAgg] = await Promise.all([
      Profile.find({ userId: { $in: peerIds } }).select(
        'userId profileCode displayName primaryPhoto city state age occupation isVerified'
      ),
      Message.aggregate([
        {
          $match: {
            receiverId: req.user._id,
            readAt: null,
          },
        },
        {
          $group: {
            _id: '$conversationId',
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const profileByUserId = new Map(peerProfiles.map((p) => [String(p.userId), p]));
    const unreadMap = new Map(unreadAgg.map((u) => [String(u._id), u.count]));

    const enriched = conversations.map((c) => {
      const peerId = c.participants.find((p) => String(p) !== String(req.user._id));
      const peerProfile = profileByUserId.get(String(peerId));
      return {
        id: String(c._id),
        peerUserId: String(peerId),
        peerProfile: peerProfile
          ? {
              id: String(peerProfile._id),
              profileCode: peerProfile.profileCode,
              displayName: peerProfile.displayName,
              primaryPhoto: peerProfile.primaryPhoto,
              city: peerProfile.city,
              state: peerProfile.state,
              age: peerProfile.age,
              occupation: peerProfile.occupation,
              isVerified: peerProfile.isVerified,
            }
          : null,
        lastMessageText: c.lastMessageText,
        lastMessageAt: c.lastMessageAt,
        unreadCount: unreadMap.get(String(c._id)) || 0,
        isBlocked: blockedPeerIds.has(String(peerId)),
      };
    });

    return res.status(200).json({
      success: true,
      data: enriched,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getConversationMessages(req, res, next) {
  try {
    const { conversationId } = req.params;
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return next(new ApiError(404, 'Conversation not found.'));
    }

    const isParticipant = conversation.participants.some(
      (p) => String(p) === String(req.user._id)
    );
    if (!isParticipant) {
      return next(new ApiError(403, 'Access denied to this conversation.'));
    }

    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 }).limit(200);

    const readResult = await Message.updateMany(
      {
        conversationId,
        receiverId: req.user._id,
        readAt: null,
      },
      { $set: { readAt: new Date() } }
    );

    if (readResult.modifiedCount > 0) {
      const peerId = conversation.participants.find(
        (p) => String(p) !== String(req.user._id)
      );
      const io = req.app.get('io');
      if (io && peerId) {
        io.to(`user:${String(peerId)}`).emit('message:read', {
          conversationId: String(conversationId),
          readerId: String(req.user._id),
          readAt: new Date().toISOString(),
        });
      }
    }

    return res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (err) {
    return next(err);
  }
}

export async function sendMessage(req, res, next) {
  try {
    const { recipientUserId, content } = req.validatedBody;
    await assertCanCommunicate(req.user._id, recipientUserId);

    const sortedIds = [String(req.user._id), String(recipientUserId)].sort();
    const participantKey = sortedIds.join(':');

    const conversation = await Conversation.findOneAndUpdate(
      { participantKey },
      {
        $setOnInsert: { participants: sortedIds, participantKey },
        $set: {
          lastMessageText: content,
          lastMessageAt: new Date(),
          lastMessageSenderId: req.user._id,
        },
      },
      { upsert: true, new: true }
    );

    const message = await Message.create({
      conversationId: conversation._id,
      senderId: req.user._id,
      receiverId: recipientUserId,
      content,
    });

    const io = req.app.get('io');
    const payload = {
      id: String(message._id),
      conversationId: String(conversation._id),
      senderId: String(req.user._id),
      receiverId: String(recipientUserId),
      content: message.content,
      readAt: message.readAt,
      createdAt: message.createdAt,
    };

    if (io) {
      io.to(`user:${String(recipientUserId)}`).emit('message:new', payload);
      io.to(`user:${String(req.user._id)}`).emit('message:new', payload);
    }

    const senderProfile = await Profile.findOne({ userId: req.user._id }).select('displayName');
    await createNotification({
      userId: recipientUserId,
      type: 'new_message',
      title: 'New Message Received',
      body: `${senderProfile?.displayName || 'Your match'} sent you a message.`,
      link: '/messages',
      metadata: { conversationId: String(conversation._id) },
      io,
    });

    return res.status(201).json({
      success: true,
      data: message,
    });
  } catch (err) {
    return next(err);
  }
}

export async function blockUser(req, res, next) {
  try {
    const { targetUserId, reason } = req.validatedBody;
    if (String(targetUserId) === String(req.user._id)) {
      return next(new ApiError(400, 'You cannot block yourself.'));
    }

    await Block.findOneAndUpdate(
      { blockerUserId: req.user._id, blockedUserId: targetUserId },
      { reason },
      { upsert: true, new: true }
    );

    return res.status(200).json({
      success: true,
      message: 'User blocked. They can no longer view or message you.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function unblockUser(req, res, next) {
  try {
    const { targetUserId } = req.params;
    await Block.deleteOne({ blockerUserId: req.user._id, blockedUserId: targetUserId });
    return res.status(200).json({
      success: true,
      message: 'User unblocked.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function getBlockedUsers(req, res, next) {
  try {
    const blocks = await Block.find({ blockerUserId: req.user._id }).sort({ createdAt: -1 });
    const blockedIds = blocks.map((b) => b.blockedUserId);
    const profiles = await Profile.find({ userId: { $in: blockedIds } }).select(
      'userId profileCode displayName city state primaryPhoto'
    );
    const byUser = new Map(profiles.map((p) => [String(p.userId), p]));

    return res.status(200).json({
      success: true,
      data: blocks.map((b) => ({
        id: String(b._id),
        blockedUserId: String(b.blockedUserId),
        reason: b.reason,
        createdAt: b.createdAt,
        profile: byUser.get(String(b.blockedUserId)) || null,
      })),
    });
  } catch (err) {
    return next(err);
  }
}

export async function createReport(req, res, next) {
  try {
    const data = req.validatedBody;
    let targetUserId = data.targetUserId;
    let targetProfileId = data.targetProfileId || null;

    if (!targetUserId && targetProfileId) {
      const isObjId = /^[0-9a-fA-F]{24}$/.test(targetProfileId);
      const prof = await Profile.findOne(
        isObjId ? { _id: targetProfileId } : { profileCode: targetProfileId }
      );
      if (prof) {
        targetUserId = prof.userId;
        targetProfileId = prof._id;
      }
    }

    if (!targetUserId && data.targetMessageId) {
      const msg = await Message.findById(data.targetMessageId);
      if (msg) targetUserId = msg.senderId;
    }

    if (!targetUserId) {
      return next(new ApiError(400, 'Target user or profile could not be resolved for this report.'));
    }

    const report = await Report.create({
      reporterUserId: req.user._id,
      targetType: data.targetType,
      targetUserId,
      targetProfileId,
      targetMessageId: data.targetMessageId || null,
      reason: data.reason,
      details: data.details,
    });

    return res.status(201).json({
      success: true,
      message: 'Report submitted to our moderation team. Thank you for keeping Patel Matrimony safe.',
      data: { id: report._id },
    });
  } catch (err) {
    return next(err);
  }
}
