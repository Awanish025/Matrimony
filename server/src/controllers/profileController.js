import { z } from 'zod';
import { Profile } from '../models/Profile.js';
import { Interest } from '../models/Interest.js';
import { Shortlist } from '../models/Shortlist.js';
import { ProfileView } from '../models/ProfileView.js';
import { Block } from '../models/Block.js';
import { ApiError } from '../utils/ApiError.js';
import {
  calculateAge,
  calculateProfileCompletion,
  parseHeightToInches,
} from '../utils/security.js';
import { storeProfileImage } from '../services/uploadService.js';
import { computeCompatibilityScore } from '../services/compatibilityService.js';

export const stepSchemas = {
  1: z.object({
    profileCreatedBy: z.enum(['Self', 'Parent', 'Guardian', 'Sibling']),
    displayName: z.string().trim().min(2).max(100),
    gender: z.enum(['Male', 'Female']),
    dateOfBirth: z.string().optional(),
    height: z.string().trim().min(2).max(20),
    maritalStatus: z.enum(['Never Married', 'Divorced', 'Widowed', 'Awaiting Divorce']),
  }),
  2: z.object({
    subCommunity: z.string().trim().max(60).optional().default('Patel'),
    nativePlace: z.string().trim().min(2, 'Native place is required').max(120),
    motherTongue: z.string().trim().min(2).max(50),
    religion: z.string().trim().min(2).max(50),
    communityPreferences: z.string().trim().max(250).optional().default('Open to all Patel families'),
  }),
  3: z.object({
    highestEducation: z.string().trim().min(2).max(120),
    educationCategory: z.enum([
      'Engineering & Tech',
      'Medical & Healthcare',
      'Management & Finance',
      'Arts & Science',
      'Doctorate / Law',
      'Business / Other',
    ]),
    college: z.string().trim().max(150).optional().default(''),
    occupation: z.string().trim().min(2).max(120),
    companyName: z.string().trim().max(120).optional().default(''),
    annualIncome: z.string().trim().max(80).optional().default(''),
    workLocation: z.string().trim().max(120).optional().default(''),
    city: z.string().trim().min(2).max(80),
    state: z.string().trim().min(2).max(80),
  }),
  4: z.object({
    fatherOccupation: z.string().trim().min(2).max(120),
    motherOccupation: z.string().trim().min(2).max(120),
    brothers: z.coerce.number().int().min(0).max(15),
    sisters: z.coerce.number().int().min(0).max(15),
    familyType: z.enum(['Nuclear', 'Joint']),
    familyValues: z.enum(['Traditional', 'Moderate', 'Liberal']),
    familyLocation: z.string().trim().min(2).max(120),
  }),
  5: z.object({
    diet: z.string().trim().min(2).max(60),
    smoking: z.string().trim().min(2).max(60),
    drinking: z.string().trim().min(2).max(60),
    hobbies: z.array(z.string().trim().max(50)).max(15).optional().default([]),
    interests: z.array(z.string().trim().max(50)).max(15).optional().default([]),
    aboutMe: z.string().trim().min(20, 'Tell potential matches a bit more (min 20 chars)').max(1500),
  }),
  6: z.object({
    minAge: z.coerce.number().int().min(18).max(70),
    maxAge: z.coerce.number().int().min(18).max(75),
    heightRange: z.string().trim().max(50).optional().default('5\' 2" - 6\' 2"'),
    education: z.string().trim().max(150).optional().default('Graduate / Post-Graduate'),
    occupation: z.string().trim().max(150).optional().default('Any'),
    preferredLocation: z.string().trim().min(2).max(150),
    maritalStatus: z.string().trim().max(60).optional().default('Never Married'),
    expectations: z.string().trim().min(10, 'Please share your partner expectations').max(1000),
  }),
};

export const privacySchema = z.object({
  profileVisible: z.boolean().optional(),
  contactVisibility: z.enum(['accepted_only', 'private']).optional(),
  showContactOnlyToAccepted: z.boolean().optional(),
  showProfileViews: z.boolean().optional(),
});

export const verificationRequestSchema = z.object({
  documentNote: z.string().trim().min(5, 'Please provide ID verification note/reference').max(300),
});

export async function getMyProfile(req, res, next) {
  try {
    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) {
      return next(new ApiError(404, 'Matrimonial profile not found for this account.'));
    }
    return res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateProfileStep(req, res, next) {
  try {
    const step = Number(req.params.step);
    const schema = stepSchemas[step];
    if (!schema) {
      return next(new ApiError(400, 'Invalid profile wizard step (must be 1 to 6).'));
    }

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return next(new ApiError(400, issue?.message || 'Validation failed'));
    }

    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) {
      return next(new ApiError(404, 'Profile not found.'));
    }

    const data = parsed.data;
    if (step === 1) {
      profile.profileCreatedBy = data.profileCreatedBy;
      profile.displayName = data.displayName;
      profile.gender = data.gender;
      profile.height = data.height;
      profile.heightInches = parseHeightToInches(data.height);
      profile.maritalStatus = data.maritalStatus;
      if (data.dateOfBirth) {
        const computedAge = calculateAge(data.dateOfBirth);
        if (!computedAge || computedAge < 18 || computedAge > 75) {
          return next(new ApiError(400, 'Candidate age must be between 18 and 75.'));
        }
        profile.dateOfBirth = new Date(data.dateOfBirth);
        profile.age = computedAge;
      }
    } else if (step === 2) {
      profile.subCommunity = data.subCommunity || 'Patel';
      profile.nativePlace = data.nativePlace;
      profile.motherTongue = data.motherTongue;
      profile.religion = data.religion;
      profile.communityPreferences = data.communityPreferences;
    } else if (step === 3) {
      profile.highestEducation = data.highestEducation;
      profile.educationCategory = data.educationCategory;
      profile.college = data.college;
      profile.occupation = data.occupation;
      profile.companyName = data.companyName;
      profile.annualIncome = data.annualIncome;
      profile.workLocation = data.workLocation || `${data.city}, ${data.state}`;
      profile.city = data.city;
      profile.state = data.state;
    } else if (step === 4) {
      profile.family = {
        fatherOccupation: data.fatherOccupation,
        motherOccupation: data.motherOccupation,
        brothers: data.brothers,
        sisters: data.sisters,
        familyType: data.familyType,
        familyValues: data.familyValues,
        familyLocation: data.familyLocation,
      };
    } else if (step === 5) {
      profile.lifestyle = {
        diet: data.diet,
        smoking: data.smoking,
        drinking: data.drinking,
        hobbies: data.hobbies,
        interests: data.interests,
        aboutMe: data.aboutMe,
      };
    } else if (step === 6) {
      if (data.minAge > data.maxAge) {
        return next(new ApiError(400, 'Preferred minimum age cannot exceed maximum age.'));
      }
      profile.partnerPreferences = {
        ageRange: `${data.minAge} - ${data.maxAge} Years`,
        minAge: data.minAge,
        maxAge: data.maxAge,
        heightRange: data.heightRange,
        education: data.education,
        occupation: data.occupation,
        preferredLocation: data.preferredLocation,
        maritalStatus: data.maritalStatus,
        expectations: data.expectations,
      };
    }

    const { percentage, completedSteps } = calculateProfileCompletion(profile);
    profile.completionPercentage = percentage;
    profile.completedSteps = completedSteps;
    profile.lastActiveAt = new Date();

    await profile.save();

    return res.status(200).json({
      success: true,
      message: `Step ${step} saved successfully.`,
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function uploadProfilePhoto(req, res, next) {
  try {
    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) return next(new ApiError(404, 'Profile not found.'));

    if ((profile.photos?.length || 0) >= 6) {
      return next(new ApiError(400, 'Maximum of 6 profile photos allowed.'));
    }

    const uploaded = await storeProfileImage(req.file, req.user._id);
    const setAsPrimary = req.body?.setAsPrimary === 'true' || req.body?.setAsPrimary === true;

    const currentPhotos = (profile.photos || []).filter(
      (p) => !p.startsWith('/images/groom-') && !p.startsWith('/images/bride-')
    );
    const nextPhotos = [...currentPhotos, uploaded.url];

    profile.photos = nextPhotos;
    if (
      setAsPrimary ||
      profile.primaryPhoto.startsWith('/images/groom-') ||
      profile.primaryPhoto.startsWith('/images/bride-')
    ) {
      profile.primaryPhoto = uploaded.url;
    }

    const { percentage, completedSteps } = calculateProfileCompletion(profile);
    profile.completionPercentage = percentage;
    profile.completedSteps = completedSteps;
    await profile.save();

    return res.status(201).json({
      success: true,
      message: 'Profile photo uploaded securely.',
      data: {
        url: uploaded.url,
        provider: uploaded.provider,
        profile,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteProfilePhoto(req, res, next) {
  try {
    const photoUrl = req.body?.photoUrl;
    if (typeof photoUrl !== 'string' || !photoUrl.trim()) {
      return next(new ApiError(400, 'Photo URL is required.'));
    }

    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) return next(new ApiError(404, 'Profile not found.'));

    const remaining = (profile.photos || []).filter((p) => p !== photoUrl);
    const fallback = profile.gender === 'Male' ? '/images/groom-1.jpg' : '/images/bride-1.jpg';

    profile.photos = remaining.length > 0 ? remaining : [fallback];
    if (profile.primaryPhoto === photoUrl) {
      profile.primaryPhoto = profile.photos[0];
    }

    await profile.save();
    return res.status(200).json({
      success: true,
      message: 'Photo removed from profile.',
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function setPrimaryPhoto(req, res, next) {
  try {
    const photoUrl = req.body?.photoUrl;
    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) return next(new ApiError(404, 'Profile not found.'));
    if (typeof photoUrl !== 'string' || !profile.photos.includes(photoUrl)) {
      return next(new ApiError(400, 'Selected photo does not belong to your profile.'));
    }
    profile.primaryPhoto = photoUrl;
    await profile.save();
    return res.status(200).json({
      success: true,
      message: 'Primary profile photo updated.',
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updatePrivacySettings(req, res, next) {
  try {
    const data = req.validatedBody;
    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) return next(new ApiError(404, 'Profile not found.'));

    if (typeof data.profileVisible === 'boolean') {
      profile.privacySettings.profileVisible = data.profileVisible;
    }
    if (data.contactVisibility) {
      profile.privacySettings.contactVisibility = data.contactVisibility;
      profile.privacySettings.showContactOnlyToAccepted = data.contactVisibility === 'accepted_only';
    } else if (typeof data.showContactOnlyToAccepted === 'boolean') {
      profile.privacySettings.showContactOnlyToAccepted = data.showContactOnlyToAccepted;
    }
    if (typeof data.showProfileViews === 'boolean') {
      profile.privacySettings.showProfileViews = data.showProfileViews;
    }

    await profile.save();
    return res.status(200).json({
      success: true,
      message: 'Privacy settings updated.',
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function requestProfileVerification(req, res, next) {
  try {
    const { documentNote } = req.validatedBody;
    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) return next(new ApiError(404, 'Profile not found.'));

    if (profile.isVerified) {
      return res.status(200).json({
        success: true,
        message: 'Your profile is already verified.',
        data: profile,
      });
    }

    profile.verificationStatus = 'pending';
    profile.verificationDocumentNote = documentNote;
    profile.verificationRejectionReason = '';
    await profile.save();

    return res.status(200).json({
      success: true,
      message: 'Verification request submitted for moderation review.',
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getUserDashboard(req, res, next) {
  try {
    const myProfile = await Profile.findOne({ userId: req.user._id });
    if (!myProfile) {
      return next(new ApiError(404, 'Profile not found.'));
    }

    const blocks = await Block.find({
      $or: [{ blockerUserId: req.user._id }, { blockedUserId: req.user._id }],
    });
    const blockedIds = blocks.map((b) =>
      String(b.blockerUserId) === String(req.user._id) ? b.blockedUserId : b.blockerUserId
    );

    const targetGender = myProfile.gender === 'Male' ? 'Female' : 'Male';
    const candidateQuery = {
      userId: { $nin: [req.user._id, ...blockedIds] },
      gender: targetGender,
      'privacySettings.profileVisible': { $ne: false },
    };

    const [
      candidates,
      recentlyJoined,
      receivedInterests,
      sentInterests,
      shortlists,
      profileViews,
    ] = await Promise.all([
      Profile.find(candidateQuery).limit(20).select('-userId -privacySettings'),
      Profile.find({
        userId: { $nin: [req.user._id, ...blockedIds] },
        'privacySettings.profileVisible': { $ne: false },
      })
        .sort({ createdAt: -1 })
        .limit(6)
        .select('-userId -privacySettings'),
      Interest.find({ receiverUserId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('senderProfileId', 'profileCode displayName age height city state primaryPhoto occupation highestEducation isVerified membershipTier'),
      Interest.find({ senderUserId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('receiverProfileId', 'profileCode displayName age height city state primaryPhoto occupation highestEducation isVerified membershipTier'),
      Shortlist.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('targetProfileId', 'profileCode displayName age height city state primaryPhoto occupation highestEducation isVerified membershipTier'),
      ProfileView.find({ viewedUserId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('viewerProfileId', 'profileCode displayName age height city state primaryPhoto occupation highestEducation isVerified'),
    ]);

    const recommendedMatches = candidates
      .map((cand) => {
        const obj = cand.toObject();
        return {
          ...obj,
          id: String(obj._id),
          compatibilityScore: computeCompatibilityScore(myProfile, obj),
        };
      })
      .sort((a, b) => b.compatibilityScore - a.compatibilityScore)
      .slice(0, 6);

    const [receivedPendingCount, acceptedCount, shortlistCount, viewCount] = await Promise.all([
      Interest.countDocuments({ receiverUserId: req.user._id, status: 'pending' }),
      Interest.countDocuments({
        $or: [{ senderUserId: req.user._id }, { receiverUserId: req.user._id }],
        status: 'accepted',
      }),
      Shortlist.countDocuments({ userId: req.user._id }),
      ProfileView.countDocuments({ viewedUserId: req.user._id }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        myProfile,
        stats: {
          completionPercentage: myProfile.completionPercentage,
          verificationStatus: myProfile.verificationStatus,
          isVerified: myProfile.isVerified,
          receivedPendingCount,
          acceptedCount,
          shortlistCount,
          profileViewsCount: viewCount,
          membershipTier: req.user.membershipTier,
          membershipExpiresAt: req.user.membershipExpiresAt,
        },
        recommendedMatches,
        recentlyJoined: recentlyJoined.map((p) => ({ ...p.toObject(), id: String(p._id) })),
        recentReceivedInterests: receivedInterests,
        recentSentInterests: sentInterests,
        shortlistedProfiles: shortlists.map((s) => s.targetProfileId).filter(Boolean),
        recentProfileViews: profileViews
          .filter((v) => v.viewerProfileId)
          .map((v) => ({
            viewedAt: v.createdAt,
            profile: v.viewerProfileId,
          })),
      },
    });
  } catch (err) {
    return next(err);
  }
}
