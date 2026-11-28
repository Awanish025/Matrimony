import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const SALT_ROUNDS = 12;

export async function hashPassword(plainText) {
  return bcrypt.hash(plainText, SALT_ROUNDS);
}

export async function comparePassword(plainText, passwordHash) {
  return bcrypt.compare(plainText, passwordHash);
}

export function generateOtp() {
  return String(crypto.randomInt(100000, 999999));
}

export function generateRandomToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      tv: user.tokenVersion || 0,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

export function calculateAge(dateOfBirth) {
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

export function parseHeightToInches(heightStr) {
  if (!heightStr) return 65;
  const match = String(heightStr).match(/(\d+)\s*'\s*(\d+)?/);
  if (match) {
    const feet = Number(match[1]) || 5;
    const inches = Number(match[2]) || 0;
    return Math.min(84, Math.max(48, feet * 12 + inches));
  }
  const num = Number(heightStr);
  if (!Number.isNaN(num) && num >= 48 && num <= 84) return num;
  return 65;
}

export function calculateProfileCompletion(profile) {
  if (!profile) return { percentage: 0, completedSteps: [] };

  const checks = [
    // Step 1: Basic Info
    Boolean(
      profile.displayName &&
        profile.gender &&
        profile.height &&
        profile.maritalStatus &&
        profile.primaryPhoto
    ),
    // Step 2: Community Details
    Boolean(profile.nativePlace && profile.motherTongue && profile.religion),
    // Step 3: Education & Career
    Boolean(profile.highestEducation && profile.occupation && profile.city && profile.state),
    // Step 4: Family Details
    Boolean(
      profile.family?.fatherOccupation &&
        profile.family?.motherOccupation &&
        profile.family?.familyType &&
        profile.family?.familyLocation
    ),
    // Step 5: Lifestyle
    Boolean(
      profile.lifestyle?.diet &&
        profile.lifestyle?.aboutMe &&
        profile.lifestyle.aboutMe.trim().length >= 20
    ),
    // Step 6: Partner Preferences
    Boolean(
      profile.partnerPreferences?.ageRange &&
        profile.partnerPreferences?.preferredLocation &&
        profile.partnerPreferences?.expectations
    ),
  ];

  const completedSteps = checks
    .map((done, idx) => (done ? idx + 1 : null))
    .filter(Boolean);

  const percentage = Math.max(15, Math.round((completedSteps.length / 6) * 100));
  return { percentage, completedSteps };
}

export function sanitizeUser(userDoc) {
  if (!userDoc) return null;
  const u = typeof userDoc.toObject === 'function' ? userDoc.toObject() : userDoc;
  return {
    id: String(u._id),
    fullName: u.fullName,
    email: u.email,
    mobile: u.mobile,
    gender: u.gender,
    dateOfBirth: u.dateOfBirth,
    accountType: u.accountType,
    isPatelCommunityConfirmed: u.isPatelCommunityConfirmed,
    role: u.role,
    isEmailVerified: Boolean(u.isEmailVerified),
    isMobileVerified: Boolean(u.isMobileVerified),
    accountStatus: u.accountStatus,
    membershipTier: u.membershipTier,
    membershipExpiresAt: u.membershipExpiresAt || null,
    notificationPreferences: u.notificationPreferences || {
      emailOnInterest: true,
      emailOnMessage: true,
      inAppProfileViews: true,
      inAppMarketing: false,
    },
    lastActiveAt: u.lastActiveAt,
    createdAt: u.createdAt,
  };
}
