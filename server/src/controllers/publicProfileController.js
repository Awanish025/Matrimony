import { Profile } from '../models/Profile.js';
import { User } from '../models/User.js';
import { Interest } from '../models/Interest.js';
import { Shortlist } from '../models/Shortlist.js';
import { Block } from '../models/Block.js';
import { ProfileView } from '../models/ProfileView.js';
import { getDbStatus } from '../config/db.js';
import { SEED_PROFILES } from '../utils/seedData.js';
import { ApiError } from '../utils/ApiError.js';
import { computeCompatibilityScore } from '../services/compatibilityService.js';
import { createNotification } from '../services/notificationDeliveryService.js';

function toPublicSummary(profile, extra = {}) {
  const obj = typeof profile.toObject === 'function' ? profile.toObject() : profile;
  return {
    id: obj._id ? String(obj._id) : obj.profileCode,
    userId: obj.userId ? String(obj.userId) : undefined,
    profileCode: obj.profileCode,
    profileCreatedBy: obj.profileCreatedBy,
    displayName: obj.displayName,
    gender: obj.gender,
    age: obj.age,
    height: obj.height,
    heightInches: obj.heightInches,
    maritalStatus: obj.maritalStatus,
    primaryPhoto: obj.primaryPhoto,
    subCommunity: obj.subCommunity,
    nativePlace: obj.nativePlace,
    motherTongue: obj.motherTongue,
    highestEducation: obj.highestEducation,
    educationCategory: obj.educationCategory,
    occupation: obj.occupation,
    annualIncome: obj.annualIncome,
    city: obj.city,
    state: obj.state,
    familyType: obj.family?.familyType,
    isVerified: obj.isVerified,
    isFeatured: obj.isFeatured,
    membershipTier: obj.membershipTier,
    lastActiveAt: obj.lastActiveAt,
    ...extra,
  };
}

function toPublicDetail(profile, extra = {}) {
  const obj = typeof profile.toObject === 'function' ? profile.toObject() : profile;
  return {
    ...toPublicSummary(obj),
    photos: obj.photos?.length ? obj.photos : [obj.primaryPhoto],
    religion: obj.religion,
    communityPreferences: obj.communityPreferences,
    college: obj.college,
    companyName: obj.companyName,
    annualIncome: obj.annualIncome,
    workLocation: obj.workLocation,
    family: obj.family,
    lifestyle: obj.lifestyle,
    partnerPreferences: obj.partnerPreferences,
    contactProtected: !extra.contactDetails,
    ...extra,
  };
}

function escapeRegex(val) {
  return String(val).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function filterSeedProfiles(queryParams) {
  const {
    lookingFor,
    minAge,
    maxAge,
    minHeightInches,
    maxHeightInches,
    education,
    occupation,
    annualIncome,
    location,
    city,
    state,
    nativePlace,
    subCommunity,
    motherTongue,
    familyType,
    maritalStatus,
    sort = 'newest',
  } = queryParams;

  let results = [...SEED_PROFILES];

  if (lookingFor === 'bride') results = results.filter((p) => p.gender === 'Female');
  else if (lookingFor === 'groom') results = results.filter((p) => p.gender === 'Male');

  if (minAge) results = results.filter((p) => p.age >= Number(minAge));
  if (maxAge) results = results.filter((p) => p.age <= Number(maxAge));
  if (minHeightInches) results = results.filter((p) => (p.heightInches || 65) >= Number(minHeightInches));
  if (maxHeightInches) results = results.filter((p) => (p.heightInches || 65) <= Number(maxHeightInches));

  if (education && education !== 'All') {
    const eduLower = education.toLowerCase();
    results = results.filter(
      (p) =>
        p.educationCategory.toLowerCase().includes(eduLower) ||
        p.highestEducation.toLowerCase().includes(eduLower)
    );
  }

  if (occupation && occupation.trim()) {
    const occLower = occupation.trim().toLowerCase();
    results = results.filter((p) => p.occupation.toLowerCase().includes(occLower));
  }

  if (annualIncome && annualIncome !== 'All') {
    const incLower = annualIncome.toLowerCase();
    results = results.filter((p) => (p.annualIncome || '').toLowerCase().includes(incLower));
  }

  if (location && location.trim()) {
    const locLower = location.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.city.toLowerCase().includes(locLower) ||
        p.state.toLowerCase().includes(locLower) ||
        (p.nativePlace && p.nativePlace.toLowerCase().includes(locLower))
    );
  }
  if (city && city.trim()) {
    results = results.filter((p) => p.city.toLowerCase().includes(city.trim().toLowerCase()));
  }
  if (state && state.trim()) {
    results = results.filter((p) => p.state.toLowerCase().includes(state.trim().toLowerCase()));
  }
  if (nativePlace && nativePlace.trim()) {
    results = results.filter((p) =>
      (p.nativePlace || '').toLowerCase().includes(nativePlace.trim().toLowerCase())
    );
  }
  if (subCommunity && subCommunity !== 'All') {
    results = results.filter((p) => p.subCommunity.toLowerCase() === subCommunity.toLowerCase());
  }
  if (motherTongue && motherTongue !== 'All') {
    results = results.filter((p) => p.motherTongue.toLowerCase() === motherTongue.toLowerCase());
  }
  if (familyType && familyType !== 'All') {
    results = results.filter((p) => p.family?.familyType === familyType);
  }
  if (maritalStatus && maritalStatus !== 'All') {
    results = results.filter((p) => p.maritalStatus === maritalStatus);
  }

  if (sort === 'active') {
    results.sort((a, b) => new Date(b.lastActiveAt) - new Date(a.lastActiveAt));
  }

  return results;
}

export async function getFeaturedProfiles(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 6, 12);

    if (getDbStatus()) {
      const profiles = await Profile.find({
        isFeatured: true,
        'privacySettings.profileVisible': { $ne: false },
      })
        .sort({ isVerified: -1, createdAt: -1 })
        .limit(limit)
        .select('-privacySettings');

      return res.status(200).json({
        success: true,
        count: profiles.length,
        data: profiles.map((p) => toPublicSummary(p)),
      });
    }

    const featured = SEED_PROFILES.filter((p) => p.isFeatured).slice(0, limit);
    return res.status(200).json({
      success: true,
      count: featured.length,
      data: featured.map((p) => toPublicSummary(p)),
    });
  } catch (err) {
    return next(err);
  }
}

export async function searchPublicProfiles(req, res, next) {
  try {
    const {
      lookingFor,
      minAge,
      maxAge,
      minHeightInches,
      maxHeightInches,
      education,
      occupation,
      annualIncome,
      location,
      city,
      state,
      nativePlace,
      subCommunity,
      motherTongue,
      familyType,
      maritalStatus,
      sort = 'newest',
      page = 1,
      limit = 9,
    } = req.query;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(24, Math.max(1, Number(limit) || 9));
    const skip = (pageNum - 1) * limitNum;

    if (getDbStatus()) {
      const filter = {
        'privacySettings.profileVisible': { $ne: false },
      };

      let myProfile = null;
      if (req.user) {
        const blocks = await Block.find({
          $or: [{ blockerUserId: req.user._id }, { blockedUserId: req.user._id }],
        });
        const excludedUserIds = [
          req.user._id,
          ...blocks.map((b) =>
            String(b.blockerUserId) === String(req.user._id) ? b.blockedUserId : b.blockerUserId
          ),
        ];
        filter.userId = { $nin: excludedUserIds };
        myProfile = await Profile.findOne({ userId: req.user._id });
      }

      if (lookingFor === 'bride') filter.gender = 'Female';
      if (lookingFor === 'groom') filter.gender = 'Male';

      if (minAge || maxAge) {
        filter.age = {};
        if (minAge) filter.age.$gte = Number(minAge);
        if (maxAge) filter.age.$lte = Number(maxAge);
      }

      if (minHeightInches || maxHeightInches) {
        filter.heightInches = {};
        if (minHeightInches) filter.heightInches.$gte = Number(minHeightInches);
        if (maxHeightInches) filter.heightInches.$lte = Number(maxHeightInches);
      }

      if (education && education !== 'All') {
        const escaped = escapeRegex(education);
        filter.$or = [
          { educationCategory: { $regex: escaped, $options: 'i' } },
          { highestEducation: { $regex: escaped, $options: 'i' } },
        ];
      }

      if (occupation && occupation.trim()) {
        filter.occupation = { $regex: escapeRegex(occupation.trim()), $options: 'i' };
      }

      if (annualIncome && annualIncome !== 'All') {
        filter.annualIncome = { $regex: escapeRegex(annualIncome.trim()), $options: 'i' };
      }

      if (location && location.trim()) {
        const escapedLoc = escapeRegex(location.trim());
        filter.$and = filter.$and || [];
        filter.$and.push({
          $or: [
            { city: { $regex: escapedLoc, $options: 'i' } },
            { state: { $regex: escapedLoc, $options: 'i' } },
            { nativePlace: { $regex: escapedLoc, $options: 'i' } },
          ],
        });
      }

      if (city && city.trim()) {
        filter.city = { $regex: escapeRegex(city.trim()), $options: 'i' };
      }
      if (state && state.trim()) {
        filter.state = { $regex: escapeRegex(state.trim()), $options: 'i' };
      }
      if (nativePlace && nativePlace.trim()) {
        filter.nativePlace = { $regex: escapeRegex(nativePlace.trim()), $options: 'i' };
      }

      if (subCommunity && subCommunity !== 'All') {
        filter.subCommunity = subCommunity;
      }

      if (motherTongue && motherTongue !== 'All') {
        filter.motherTongue = motherTongue;
      }

      if (familyType && familyType !== 'All') {
        filter['family.familyType'] = familyType;
      }

      if (maritalStatus && maritalStatus !== 'All') {
        filter.maritalStatus = maritalStatus;
      }

      let shortlistSet = new Set();
      if (req.user) {
        const myShortlists = await Shortlist.find({ userId: req.user._id }).select('targetProfileId');
        shortlistSet = new Set(myShortlists.map((s) => String(s.targetProfileId)));
      }

      if (sort === 'compatibility' && myProfile) {
        const allMatching = await Profile.find(filter).limit(100).select('-privacySettings');
        const scored = allMatching
          .map((p) => {
            const compatibilityScore = computeCompatibilityScore(myProfile, p);
            return toPublicSummary(p, {
              compatibilityScore,
              isShortlisted: shortlistSet.has(String(p._id)),
            });
          })
          .sort((a, b) => b.compatibilityScore - a.compatibilityScore);

        return res.status(200).json({
          success: true,
          data: scored.slice(skip, skip + limitNum),
          pagination: {
            page: pageNum,
            limit: limitNum,
            total: scored.length,
            totalPages: Math.ceil(scored.length / limitNum) || 1,
          },
        });
      }

      const sortObj = sort === 'active' ? { lastActiveAt: -1 } : { createdAt: -1 };
      const [profiles, total] = await Promise.all([
        Profile.find(filter).sort(sortObj).skip(skip).limit(limitNum).select('-privacySettings'),
        Profile.countDocuments(filter),
      ]);

      return res.status(200).json({
        success: true,
        data: profiles.map((p) =>
          toPublicSummary(p, {
            isShortlisted: shortlistSet.has(String(p._id)),
            ...(myProfile ? { compatibilityScore: computeCompatibilityScore(myProfile, p) } : {}),
          })
        ),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum) || 1,
        },
      });
    }

    const filtered = filterSeedProfiles(req.query);
    const paged = filtered.slice(skip, skip + limitNum);

    return res.status(200).json({
      success: true,
      data: paged.map((p) => toPublicSummary(p)),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limitNum) || 1,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicProfileById(req, res, next) {
  try {
    const { id } = req.params;

    if (getDbStatus()) {
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
      const query = isObjectId ? { _id: id } : { profileCode: id };
      const profile = await Profile.findOne(query);

      if (!profile) {
        return next(new ApiError(404, 'Matrimonial profile not found'));
      }

      const isSelf = req.user && profile.userId && String(profile.userId) === String(req.user._id);
      const isAdmin = req.user && req.user.role === 'admin';

      if (profile.privacySettings?.profileVisible === false && !isSelf && !isAdmin) {
        return next(new ApiError(404, 'Matrimonial profile is currently private or unavailable.'));
      }

      if (req.user && profile.userId && !isSelf) {
        const blocked = await Block.findOne({
          $or: [
            { blockerUserId: req.user._id, blockedUserId: profile.userId },
            { blockerUserId: profile.userId, blockedUserId: req.user._id },
          ],
        });
        if (blocked) {
          return next(new ApiError(403, 'You cannot view this profile due to block settings.'));
        }
      }

      let interestInfo = null;
      let isShortlisted = false;
      let compatibilityScore = null;
      let contactDetails = null;

      if (req.user && profile.userId && !isSelf) {
        const [interest, shortlist, myProfile] = await Promise.all([
          Interest.findOne({
            $or: [
              { senderUserId: req.user._id, receiverUserId: profile.userId },
              { senderUserId: profile.userId, receiverUserId: req.user._id },
            ],
          }),
          Shortlist.findOne({ userId: req.user._id, targetProfileId: profile._id }),
          Profile.findOne({ userId: req.user._id }),
        ]);

        if (interest) {
          interestInfo = {
            id: String(interest._id),
            status: interest.status,
            direction:
              String(interest.senderUserId) === String(req.user._id) ? 'sent' : 'received',
          };
        }
        isShortlisted = Boolean(shortlist);
        if (myProfile) {
          compatibilityScore = computeCompatibilityScore(myProfile, profile);
        }

        // Record profile view (deduplicated once per viewer per profile per day)
        const todayStr = new Date().toISOString().slice(0, 10);
        try {
          await ProfileView.create({
            viewerUserId: req.user._id,
            viewerProfileId: myProfile?._id || null,
            viewedProfileId: profile._id,
            viewedUserId: profile.userId,
            viewedOnDate: todayStr,
          });
          if (profile.privacySettings?.showProfileViews !== false) {
            await createNotification({
              userId: profile.userId,
              type: 'profile_viewed',
              title: 'Profile Viewed',
              body: `${myProfile?.displayName || 'A Patel member'} viewed your matrimonial profile.`,
              link: `/profile/${myProfile?.profileCode || ''}`,
              io: req.app.get('io'),
            });
          }
        } catch {
          // Ignore duplicate same-day view key errors
        }

        const allowContactAfterAccept =
          profile.privacySettings?.contactVisibility !== 'private';
        if (interest?.status === 'accepted' && allowContactAfterAccept) {
          const owner = await User.findById(profile.userId).select('email mobile');
          if (owner) {
            contactDetails = {
              email: owner.email,
              mobile: owner.mobile,
            };
          }
        }
      } else if (isSelf && req.user) {
        contactDetails = {
          email: req.user.email,
          mobile: req.user.mobile,
        };
      }

      return res.status(200).json({
        success: true,
        data: toPublicDetail(profile, {
          isSelf: Boolean(isSelf),
          interest: interestInfo,
          isShortlisted,
          compatibilityScore,
          contactDetails,
        }),
      });
    }

    const found = SEED_PROFILES.find((p) => p.profileCode === id);
    if (!found) {
      return next(new ApiError(404, 'Matrimonial profile not found'));
    }

    return res.status(200).json({
      success: true,
      data: toPublicDetail(found),
    });
  } catch (err) {
    return next(err);
  }
}
