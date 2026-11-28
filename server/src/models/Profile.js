import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    profileCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    profileCreatedBy: {
      type: String,
      enum: ['Self', 'Parent', 'Guardian', 'Sibling'],
      default: 'Self',
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female'],
      required: true,
      index: true,
    },
    dateOfBirth: {
      type: Date,
    },
    age: {
      type: Number,
      required: true,
      min: 18,
      max: 75,
      index: true,
    },
    height: {
      type: String,
      required: true,
      trim: true,
    },
    heightInches: {
      type: Number,
      min: 48,
      max: 84,
      index: true,
    },
    maritalStatus: {
      type: String,
      enum: ['Never Married', 'Divorced', 'Widowed', 'Awaiting Divorce'],
      default: 'Never Married',
      index: true,
    },
    primaryPhoto: {
      type: String,
      required: true,
    },
    photos: {
      type: [String],
      default: [],
    },
    subCommunity: {
      type: String,
      trim: true,
      default: 'Patel',
      index: true,
    },
    nativePlace: {
      type: String,
      trim: true,
      default: '',
      index: true,
    },
    motherTongue: {
      type: String,
      default: 'Gujarati',
      index: true,
    },
    religion: {
      type: String,
      default: 'Hindu',
    },
    communityPreferences: {
      type: String,
      trim: true,
      default: 'Open to all Patel families',
    },
    highestEducation: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    educationCategory: {
      type: String,
      enum: [
        'Engineering & Tech',
        'Medical & Healthcare',
        'Management & Finance',
        'Arts & Science',
        'Doctorate / Law',
        'Business / Other',
      ],
      default: 'Engineering & Tech',
      index: true,
    },
    college: {
      type: String,
      trim: true,
      default: '',
    },
    occupation: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    companyName: {
      type: String,
      trim: true,
      default: '',
    },
    annualIncome: {
      type: String,
      trim: true,
      default: '',
      index: true,
    },
    workLocation: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    family: {
      fatherOccupation: { type: String, default: '' },
      motherOccupation: { type: String, default: '' },
      brothers: { type: Number, default: 0, min: 0, max: 15 },
      sisters: { type: Number, default: 0, min: 0, max: 15 },
      familyType: {
        type: String,
        enum: ['Nuclear', 'Joint'],
        default: 'Nuclear',
      },
      familyValues: {
        type: String,
        enum: ['Traditional', 'Moderate', 'Liberal'],
        default: 'Moderate',
      },
      familyLocation: { type: String, default: '' },
    },
    lifestyle: {
      diet: { type: String, default: 'Vegetarian' },
      smoking: { type: String, default: 'Non-Smoker' },
      drinking: { type: String, default: 'Non-Drinker' },
      hobbies: { type: [String], default: [] },
      interests: { type: [String], default: [] },
      aboutMe: { type: String, default: '' },
    },
    partnerPreferences: {
      ageRange: { type: String, default: '22 - 32 Years' },
      minAge: { type: Number, default: 22 },
      maxAge: { type: Number, default: 32 },
      heightRange: { type: String, default: '5\' 2" - 6\' 2"' },
      education: { type: String, default: 'Graduate / Post-Graduate' },
      occupation: { type: String, default: 'Any' },
      preferredLocation: { type: String, default: 'India / Global' },
      maritalStatus: { type: String, default: 'Never Married' },
      expectations: { type: String, default: '' },
    },
    completedSteps: {
      type: [Number],
      default: [],
    },
    completionPercentage: {
      type: Number,
      default: 20,
      min: 0,
      max: 100,
    },
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified', 'rejected'],
      default: 'unverified',
      index: true,
    },
    verificationDocumentNote: {
      type: String,
      default: '',
    },
    verificationRejectionReason: {
      type: String,
      default: '',
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    membershipTier: {
      type: String,
      enum: ['free', 'gold', 'royal'],
      default: 'free',
    },
    privacySettings: {
      showContactOnlyToAccepted: { type: Boolean, default: true },
      contactVisibility: {
        type: String,
        enum: ['accepted_only', 'private'],
        default: 'accepted_only',
      },
      profileVisible: { type: Boolean, default: true },
      showProfileViews: { type: Boolean, default: true },
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

profileSchema.index({ gender: 1, age: 1, city: 1, state: 1 });
profileSchema.index({ isFeatured: 1, isVerified: 1, createdAt: -1 });
profileSchema.index({ 'family.familyType': 1, maritalStatus: 1, motherTongue: 1 });
profileSchema.index({
  displayName: 'text',
  city: 'text',
  state: 'text',
  nativePlace: 'text',
  highestEducation: 'text',
  occupation: 'text',
});

export const Profile = mongoose.model('Profile', profileSchema);
