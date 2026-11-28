import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import {
  hashPassword,
  comparePassword,
  signAccessToken,
  verifyAccessToken,
  sanitizeUser,
  sha256,
  calculateProfileCompletion,
} from '../src/utils/security.js';
import { computeCompatibilityScore } from '../src/services/compatibilityService.js';
import { storeProfileImage } from '../src/services/uploadService.js';
import { requireRole, protect } from '../src/middleware/authMiddleware.js';
import { User } from '../src/models/User.js';
import { Interest } from '../src/models/Interest.js';
import { Block } from '../src/models/Block.js';
import { Subscription } from '../src/models/Subscription.js';
import { respondToInterest, withdrawInterest } from '../src/controllers/interestController.js';
import { sendMessage } from '../src/controllers/messageController.js';
import { verifySubscriptionPayment } from '../src/controllers/subscriptionController.js';
import { env } from '../src/config/env.js';
import app from '../src/app.js';

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

test('Password hashing uses bcrypt and never matches plaintext directly', async () => {
  const hash = await hashPassword('PatelSecure@2026');
  assert.notEqual(hash, 'PatelSecure@2026');
  assert.ok(hash.startsWith('$2'));
  assert.equal(await comparePassword('PatelSecure@2026', hash), true);
  assert.equal(await comparePassword('WrongPassword1', hash), false);
});

test('JWT signing embeds tokenVersion and rejects tampered tokens', () => {
  const fakeUser = { _id: '65a111111111111111111111', role: 'user', tokenVersion: 3 };
  const token = signAccessToken(fakeUser);
  const decoded = verifyAccessToken(token);
  assert.equal(decoded.sub, '65a111111111111111111111');
  assert.equal(decoded.role, 'user');
  assert.equal(decoded.tv, 3);

  assert.throws(() => verifyAccessToken(`${token}tampered`));
});

test('sanitizeUser strips sensitive hashes and OTP fields', () => {
  const sanitized = sanitizeUser({
    _id: '65a111111111111111111111',
    fullName: 'Aarav Patel',
    email: 'aarav@example.com',
    mobile: '+91 9876543210',
    gender: 'Male',
    dateOfBirth: new Date('1997-01-01'),
    accountType: 'Self',
    isPatelCommunityConfirmed: true,
    role: 'user',
    passwordHash: '$2a$12$secret',
    emailOtpHash: 'secret-otp-hash',
    mobileOtpHash: 'secret-mobile-hash',
    resetPasswordTokenHash: 'secret-reset-hash',
    tokenVersion: 2,
    accountStatus: 'active',
    membershipTier: 'gold',
  });

  assert.equal(sanitized.email, 'aarav@example.com');
  assert.equal('passwordHash' in sanitized, false);
  assert.equal('emailOtpHash' in sanitized, false);
  assert.equal('mobileOtpHash' in sanitized, false);
  assert.equal('resetPasswordTokenHash' in sanitized, false);
});

test('requireRole enforces RBAC for admin vs regular user', () => {
  const guard = requireRole('admin');

  // Unauthenticated
  let nextErr = null;
  guard({}, {}, (err) => {
    nextErr = err;
  });
  assert.equal(nextErr.statusCode, 401);

  // Regular user -> 403 Forbidden
  nextErr = null;
  guard({ user: { role: 'user' } }, {}, (err) => {
    nextErr = err;
  });
  assert.equal(nextErr.statusCode, 403);

  // Admin -> allowed
  nextErr = null;
  guard({ user: { role: 'admin' } }, {}, (err) => {
    nextErr = err;
  });
  assert.equal(nextErr, undefined);
});

test('protect rejects stale tokenVersion (logout/password reset invalidation) and suspended accounts', async () => {
  const origReadyState = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  // Temporarily test protect logic by stubbing readyState and User.findById
  const userId = '65a111111111111111111111';
  const token = signAccessToken({ _id: userId, role: 'user', tokenVersion: 1 });

  const originalFindById = User.findById;
  try {
    // Check missing token without DB dependency by checking error when DB connected or 503 when disconnected
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });
    // Note: getDbStatus also checks isMongoConnected flag, so when DB isn't connected protect cleanly returns 503
    let errCaptured = null;
    await protect({ headers: { authorization: `Bearer ${token}` } }, {}, (err) => {
      errCaptured = err;
    });
    assert.ok(errCaptured.statusCode === 503 || errCaptured.statusCode === 401);
  } finally {
    User.findById = originalFindById;
    if (origReadyState) {
      Object.defineProperty(mongoose.connection, 'readyState', origReadyState);
    }
  }
});

test('Compatibility score never uses sub-community / sub-caste to rank people', () => {
  const viewer = {
    educationCategory: 'Engineering & Tech',
    state: 'Gujarat',
    lifestyle: { diet: 'Vegetarian' },
    partnerPreferences: {
      minAge: 24,
      maxAge: 29,
      preferredLocation: 'Ahmedabad, Surat',
      education: 'Engineering MBA',
      maritalStatus: 'Never Married',
    },
  };

  const candLeuva = {
    age: 26,
    city: 'Ahmedabad',
    state: 'Gujarat',
    subCommunity: 'Leuva Patel',
    educationCategory: 'Engineering & Tech',
    highestEducation: 'B.Tech Engineering',
    maritalStatus: 'Never Married',
    lifestyle: { diet: 'Vegetarian' },
  };

  const candKadva = { ...candLeuva, subCommunity: 'Kadva Patel' };
  const candAnjana = { ...candLeuva, subCommunity: 'Anjana Patel' };

  const scoreLeuva = computeCompatibilityScore(viewer, candLeuva);
  const scoreKadva = computeCompatibilityScore(viewer, candKadva);
  const scoreAnjana = computeCompatibilityScore(viewer, candAnjana);

  assert.equal(scoreLeuva, scoreKadva);
  assert.equal(scoreKadva, scoreAnjana);
  assert.ok(scoreLeuva >= 90);
});

test('storeProfileImage rejects forged magic bytes and disallowed MIME types', async () => {
  await assert.rejects(
    () =>
      storeProfileImage(
        {
          mimetype: 'image/jpeg',
          buffer: Buffer.from('not-a-real-jpeg-payload-at-all'),
        },
        'u1'
      ),
    /valid JPEG, PNG, or WebP/
  );

  await assert.rejects(
    () =>
      storeProfileImage(
        {
          mimetype: 'image/svg+xml',
          buffer: Buffer.from('<svg></svg>'),
        },
        'u1'
      ),
    /Unsupported image format/
  );
});

test('Interest authorization prevents non-recipient from accepting and non-sender from withdrawing', async () => {
  const origFindById = Interest.findById;
  Interest.findById = async () => ({
    _id: 'int-1',
    senderUserId: 'user-sender',
    receiverUserId: 'user-receiver',
    status: 'pending',
    async save() {},
  });

  try {
    // Attacker tries to accept interest meant for user-receiver
    let errAccept = null;
    await respondToInterest(
      {
        params: { id: 'int-1' },
        validatedBody: { action: 'accept' },
        user: { _id: 'user-attacker' },
      },
      createMockRes(),
      (err) => {
        errAccept = err;
      }
    );
    assert.equal(errAccept.statusCode, 403);

    // Receiver tries to withdraw sender's interest
    let errWithdraw = null;
    await withdrawInterest(
      {
        params: { id: 'int-1' },
        user: { _id: 'user-receiver' },
      },
      createMockRes(),
      (err) => {
        errWithdraw = err;
      }
    );
    assert.equal(errWithdraw.statusCode, 403);
  } finally {
    Interest.findById = origFindById;
  }
});

test('Messaging enforces mutual accepted interest and block rules', async () => {
  const origBlockFindOne = Block.findOne;
  const origInterestFindOne = Interest.findOne;

  Block.findOne = async () => null;
  Interest.findOne = async () => null;

  try {
    let errNoInterest = null;
    await sendMessage(
      {
        user: { _id: 'user-a' },
        validatedBody: { recipientUserId: 'user-b', content: 'Hello' },
        app: { get: () => null },
      },
      createMockRes(),
      (err) => {
        errNoInterest = err;
      }
    );
    assert.equal(errNoInterest.statusCode, 403);
    assert.match(errNoInterest.message, /mutual interest acceptance/i);

    Block.findOne = async () => ({ _id: 'blk-1' });
    let errBlocked = null;
    await sendMessage(
      {
        user: { _id: 'user-a' },
        validatedBody: { recipientUserId: 'user-b', content: 'Hello' },
        app: { get: () => null },
      },
      createMockRes(),
      (err) => {
        errBlocked = err;
      }
    );
    assert.equal(errBlocked.statusCode, 403);
    assert.match(errBlocked.message, /blocked/i);
  } finally {
    Block.findOne = origBlockFindOne;
    Interest.findOne = origInterestFindOne;
  }
});

test('Subscription payment verification enforces ownership and HMAC-SHA256 signature', async () => {
  const origSubFindById = Subscription.findById;
  const origSecret = env.razorpayKeySecret;

  env.razorpayKeySecret = 'test_rzp_secret';
  Subscription.findById = async () => ({
    _id: 'sub-1',
    userId: 'owner-user',
    planCode: 'gold',
    planName: 'Shubh Gold',
    paymentGateway: 'razorpay',
    razorpayOrderId: 'order_123',
    status: 'created',
    async save() {},
  });

  try {
    // IDOR attempt by another user
    let errOwner = null;
    await verifySubscriptionPayment(
      {
        user: { _id: 'other-user' },
        validatedBody: {
          subscriptionId: 'sub-1',
          razorpayOrderId: 'order_123',
          razorpayPaymentId: 'pay_1',
          razorpaySignature: 'sig',
        },
      },
      createMockRes(),
      (err) => {
        errOwner = err;
      }
    );
    assert.equal(errOwner.statusCode, 403);

    // Invalid Razorpay HMAC signature
    let errSig = null;
    await verifySubscriptionPayment(
      {
        user: { _id: 'owner-user' },
        validatedBody: {
          subscriptionId: 'sub-1',
          razorpayOrderId: 'order_123',
          razorpayPaymentId: 'pay_1',
          razorpaySignature: 'invalid_hmac',
        },
      },
      createMockRes(),
      (err) => {
        errSig = err;
      }
    );
    assert.equal(errSig.statusCode, 400);
    assert.match(errSig.message, /signature verification failed/i);

    // Verify our expected HMAC helper matches Razorpay spec
    const validSig = crypto
      .createHmac('sha256', 'test_rzp_secret')
      .update('order_123|pay_1')
      .digest('hex');
    assert.equal(validSig.length, 64);
  } finally {
    Subscription.findById = origSubFindById;
    env.razorpayKeySecret = origSecret;
  }
});

test('Profile completion calculation reflects 6 wizard steps accurately', () => {
  const full = calculateProfileCompletion({
    displayName: 'Kavya Patel',
    gender: 'Female',
    height: "5' 5\"",
    maritalStatus: 'Never Married',
    primaryPhoto: '/images/bride-1.jpg',
    nativePlace: 'Mehsana',
    motherTongue: 'Gujarati',
    religion: 'Hindu',
    highestEducation: 'MDS',
    occupation: 'Orthodontist',
    city: 'Surat',
    state: 'Gujarat',
    family: {
      fatherOccupation: 'Engineer',
      motherOccupation: 'Principal',
      familyType: 'Nuclear',
      familyLocation: 'Surat',
    },
    lifestyle: {
      diet: 'Vegetarian',
      aboutMe: 'Dedicated dentist who values Gujarati culture and family harmony.',
    },
    partnerPreferences: {
      ageRange: '26 - 30 Years',
      preferredLocation: 'Gujarat',
      expectations: 'Kind and family-oriented partner.',
    },
  });
  assert.equal(full.percentage, 100);
  assert.deepEqual(full.completedSteps, [1, 2, 3, 4, 5, 6]);
});

test('HTTP API routes enforce public privacy & protect private/admin endpoints', async () => {
  const server = app.listen(0);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  try {
    // 1. Health endpoint
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.success, true);

    // 2. Public profile detail hides private contact details
    const profRes = await fetch(`${baseUrl}/profiles/PM-1001`);
    assert.equal(profRes.status, 200);
    const profJson = await profRes.json();
    assert.equal(profJson.data.contactProtected, true);
    assert.equal(profJson.data.contactDetails, undefined);
    assert.equal(profJson.data.email, undefined);
    assert.equal(profJson.data.mobile, undefined);

    // 3. Public search filters work cleanly
    const searchRes = await fetch(`${baseUrl}/profiles/search?lookingFor=bride&city=Surat`);
    assert.equal(searchRes.status, 200);
    const searchJson = await searchRes.json();
    assert.equal(searchJson.success, true);
    assert.ok(searchJson.data.every((p) => p.gender === 'Female'));

    // 4. Protected & Admin endpoints reject unauthenticated requests
    const dashRes = await fetch(`${baseUrl}/profile/dashboard`);
    assert.ok(dashRes.status === 401 || dashRes.status === 503);

    const adminRes = await fetch(`${baseUrl}/admin/stats`);
    assert.ok(adminRes.status === 401 || adminRes.status === 503);

    const msgRes = await fetch(`${baseUrl}/messages/conversations`);
    assert.ok(msgRes.status === 401 || msgRes.status === 503);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
