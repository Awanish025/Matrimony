import mongoose from 'mongoose';

const membershipPlanSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      enum: ['free', 'gold', 'royal'],
    },
    name: { type: String, required: true },
    tagline: { type: String, required: true },
    priceInr: { type: Number, required: true },
    billingCycle: { type: String, required: true },
    isPopular: { type: Boolean, default: false },
    features: { type: [String], required: true },
    dailyInterestLimit: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const MembershipPlan = mongoose.model('MembershipPlan', membershipPlanSchema);
