import mongoose from 'mongoose';

const profileViewSchema = new mongoose.Schema(
  {
    viewerUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    viewerProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      default: null,
    },
    viewedProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
      index: true,
    },
    viewedUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    viewedOnDate: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

profileViewSchema.index(
  { viewerUserId: 1, viewedProfileId: 1, viewedOnDate: 1 },
  { unique: true }
);
profileViewSchema.index({ viewedUserId: 1, createdAt: -1 });

export const ProfileView = mongoose.model('ProfileView', profileViewSchema);
