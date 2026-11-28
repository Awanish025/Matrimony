import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    planCode: {
      type: String,
      enum: ['free', 'gold', 'royal'],
      required: true,
    },
    planName: {
      type: String,
      required: true,
    },
    amountInr: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    status: {
      type: String,
      enum: ['created', 'active', 'expired', 'cancelled', 'failed'],
      default: 'created',
      index: true,
    },
    paymentGateway: {
      type: String,
      enum: ['razorpay', 'sandbox'],
      default: 'razorpay',
    },
    razorpayOrderId: {
      type: String,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      default: '',
    },
    razorpaySignature: {
      type: String,
      default: '',
    },
    startsAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  { timestamps: true }
);

subscriptionSchema.index({ userId: 1, status: 1, createdAt: -1 });

export const Subscription = mongoose.model('Subscription', subscriptionSchema);
