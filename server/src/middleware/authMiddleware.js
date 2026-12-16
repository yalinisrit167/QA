import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../shared/AppError.js';
import { FIXTURE_IDS, MOCK_USERS } from '../shared/fixtures.js';

function resolveMockUser(req) {
  const headerUserId = req.headers['x-mock-user-id'];
  if (headerUserId && MOCK_USERS[headerUserId]) {
    return { ...MOCK_USERS[headerUserId] };
  }
  const baseUser = { ...MOCK_USERS[FIXTURE_IDS.USERS.ALICE] };
  if (req.headers['x-mock-role'] === 'ADMIN') {
    baseUser.role = 'ADMIN';
  }
  return baseUser;
}

export function authenticate(req, _res, next) {
  if (env.useMockAuth) {
    req.user = resolveMockUser(req);
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (decoded.status && decoded.status !== 'ACTIVE') {
      return next(new AppError('Account is suspended or banned', 403));
    }
    req.user = decoded;
    return next();
  } catch {
    return next(new AppError('Invalid or expired token', 401));
  }
}

export function optionalAuth(req, _res, next) {
  if (env.useMockAuth) {
    req.user = resolveMockUser(req);
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  const token = authHeader.slice(7);
  try {
    req.user = jwt.verify(token, env.jwtSecret);
  } catch {
    req.user = null;
  }
  return next();
}

export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403));
    }
    return next();
  };
}
