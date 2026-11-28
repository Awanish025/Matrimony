import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { z } from 'zod';
import { env } from '../config/env.js';
import { MembershipPlan } from '../models/MembershipPlan.js';
import { Subscription } from '../models/Subscription.js';
import { User } from '../models/User.js';
import { Profile } from '../models/Profile.js';
import { ApiError } from '../utils/ApiError.js';
import { createNotification } from '../services/notificationDeliveryService.js';

export const createOrderSchema = z.object({
  planCode: z.enum(['gold', 'royal']),
});

export const verifyPaymentSchema = z.object({
  subscriptionId: z.string().trim().min(1),
  razorpayOrderId: z.string().trim().min(1),
  razorpayPaymentId: z.string().trim().min(1),
  razorpaySignature: z.string().trim().min(1),
});

function getRazorpayClient() {
  if (env.razorpayKeyId && env.razorpayKeySecret) {
    return new Razorpay({
      key_id: env.razorpayKeyId,
      key_secret: env.razorpayKeySecret,
    });
  }
  return null;
}

export async function getMySubscription(req, res, next) {
  try {
    const subscriptions = await Subscription.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    return res.status(200).json({
      success: true,
      data: {
        currentTier: req.user.membershipTier,
        expiresAt: req.user.membershipExpiresAt,
        history: subscriptions,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createSubscriptionOrder(req, res, next) {
  try {
    const { planCode } = req.validatedBody;
    const plan = await MembershipPlan.findOne({ code: planCode, isActive: true });
    if (!plan) {
      return next(new ApiError(404, 'Selected membership plan is currently unavailable.'));
    }

    const razorpay = getRazorpayClient();
    let orderId = `order_sandbox_${crypto.randomBytes(6).toString('hex')}`;
    let gateway = 'sandbox';

    if (razorpay) {
      const order = await razorpay.orders.create({
        amount: Math.round(plan.priceInr * 100),
        currency: 'INR',
        receipt: `pm_${String(req.user._id).slice(-6)}_${Date.now()}`,
        notes: {
          userId: String(req.user._id),
          planCode: plan.code,
        },
      });
      orderId = order.id;
      gateway = 'razorpay';
    }

    const subscription = await Subscription.create({
      userId: req.user._id,
      planCode: plan.code,
      planName: plan.name,
      amountInr: plan.priceInr,
      status: 'created',
      paymentGateway: gateway,
      razorpayOrderId: orderId,
    });

    return res.status(201).json({
      success: true,
      data: {
        subscriptionId: String(subscription._id),
        orderId,
        amountPaise: Math.round(plan.priceInr * 100),
        amountInr: plan.priceInr,
        currency: 'INR',
        planName: plan.name,
        planCode: plan.code,
        gateway,
        razorpayKeyId: env.razorpayKeyId || null,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function verifySubscriptionPayment(req, res, next) {
  try {
    const { subscriptionId, razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      req.validatedBody;

    const subscription = await Subscription.findById(subscriptionId);
    if (!subscription) {
      return next(new ApiError(404, 'Subscription order not found.'));
    }

    if (String(subscription.userId) !== String(req.user._id)) {
      return next(new ApiError(403, 'Forbidden: order does not belong to your account.'));
    }

    if (subscription.razorpayOrderId !== razorpayOrderId) {
      return next(new ApiError(400, 'Order ID mismatch.'));
    }

    if (subscription.status === 'active') {
      return res.status(200).json({
        success: true,
        message: 'Subscription already activated.',
        data: subscription,
      });
    }

    if (subscription.paymentGateway === 'razorpay') {
      const expected = crypto
        .createHmac('sha256', env.razorpayKeySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (expected !== razorpaySignature) {
        subscription.status = 'failed';
        await subscription.save();
        return next(new ApiError(400, 'Payment signature verification failed.'));
      }
    } else if (env.nodeEnv === 'production') {
      return next(new ApiError(500, 'Razorpay payment gateway keys are not configured.'));
    }

    const durationMonths = subscription.planCode === 'royal' ? 6 : 3;
    const startsAt = new Date();
    const expiresAt = new Date(startsAt);
    expiresAt.setMonth(expiresAt.getMonth() + durationMonths);

    subscription.status = 'active';
    subscription.razorpayPaymentId = razorpayPaymentId;
    subscription.razorpaySignature = razorpaySignature;
    subscription.startsAt = startsAt;
    subscription.expiresAt = expiresAt;
    await subscription.save();

    await Promise.all([
      User.findByIdAndUpdate(req.user._id, {
        membershipTier: subscription.planCode,
        membershipExpiresAt: expiresAt,
      }),
      Profile.findOneAndUpdate(
        { userId: req.user._id },
        { membershipTier: subscription.planCode }
      ),
    ]);

    await createNotification({
      userId: req.user._id,
      type: 'subscription_activated',
      title: `${subscription.planName} Activated!`,
      body: `Your ${subscription.planName} membership is active until ${expiresAt.toLocaleDateString('en-IN')}.`,
      link: '/membership',
      io: req.app.get('io'),
    });

    return res.status(200).json({
      success: true,
      message: `${subscription.planName} membership activated successfully!`,
      data: {
        subscription,
        membershipTier: subscription.planCode,
        expiresAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}
