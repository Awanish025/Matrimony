import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female'],
      required: true,
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    accountType: {
      type: String,
      enum: ['Self', 'Parent', 'Guardian', 'Sibling'],
      default: 'Self',
    },
    isPatelCommunityConfirmed: {
      type: Boolean,
      required: true,
      default: true,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    isEmailVerified: { type: Boolean, default: false },
    isMobileVerified: { type: Boolean, default: false },
    emailOtpHash: { type: String, select: false },
    emailOtpExpiresAt: { type: Date, select: false },
    mobileOtpHash: { type: String, select: false },
    mobileOtpExpiresAt: { type: Date, select: false },
    otpAttempts: { type: Number, default: 0, select: false },
    resetPasswordTokenHash: { type: String, select: false },
    resetPasswordExpiresAt: { type: Date, select: false },
    tokenVersion: { type: Number, default: 0 },
    accountStatus: {
      type: String,
      enum: ['active', 'suspended', 'deleted'],
      default: 'active',
    },
    suspensionReason: { type: String, default: '' },
    membershipTier: {
      type: String,
      enum: ['free', 'gold', 'royal'],
      default: 'free',
    },
    membershipExpiresAt: { type: Date, default: null },
    notificationPreferences: {
      emailOnInterest: { type: Boolean, default: true },
      emailOnMessage: { type: Boolean, default: true },
      inAppProfileViews: { type: Boolean, default: true },
      inAppMarketing: { type: Boolean, default: false },
    },
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, accountStatus: 1 });
userSchema.index({ mobile: 1 });

export const User = mongoose.model('User', userSchema);
