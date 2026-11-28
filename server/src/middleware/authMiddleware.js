import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/security.js';
import { getDbStatus } from '../config/db.js';

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

export async function protect(req, _res, next) {
  try {
    if (!getDbStatus()) {
      return next(
        new ApiError(503, 'Database connection is currently unavailable. Please start MongoDB.')
      );
    }

    const token = extractBearerToken(req);
    if (!token) {
      return next(new ApiError(401, 'Authentication required. Please sign in.'));
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      return next(new ApiError(401, 'Session expired or invalid token. Please sign in again.'));
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      return next(new ApiError(401, 'User account no longer exists.'));
    }

    if (user.accountStatus === 'suspended') {
      return next(
        new ApiError(
          403,
          user.suspensionReason
            ? `Account suspended: ${user.suspensionReason}`
            : 'Your account has been suspended by moderation.'
        )
      );
    }

    if (user.accountStatus === 'deleted') {
      return next(new ApiError(401, 'Account has been deleted.'));
    }

    if ((user.tokenVersion || 0) !== (decoded.tv ?? 0)) {
      return next(new ApiError(401, 'Session invalidated. Please sign in again.'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    if (!getDbStatus()) return next();
    const token = extractBearerToken(req);
    if (!token) return next();

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub);
    if (
      user &&
      user.accountStatus === 'active' &&
      (user.tokenVersion || 0) === (decoded.tv ?? 0)
    ) {
      req.user = user;
    }
    return next();
  } catch {
    return next();
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'Forbidden: insufficient permissions for this action.'));
    }
    return next();
  };
}
