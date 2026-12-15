const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { HttpError } = require('../utils/http');

/** Verifies the `Authorization: Bearer <jwt>` header and loads req.user. */
async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new HttpError(401, 'Please log in to continue.');
    if (!process.env.JWT_SECRET) {
      throw new HttpError(500, 'Server authentication secret is not configured.');
    }
    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw new HttpError(401, 'Your session has expired. Please log in again.');
    }
    const user = await User.findById(payload.sub);
    if (!user) throw new HttpError(401, 'Account no longer exists.');
    if (user.active === false) throw new HttpError(403, 'This account has been deactivated. Contact the administrator.');
    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
}

/** Same as requireAuth but never fails — attaches req.user when a valid token exists. */
async function optionalAuth(req, res, next) {
  if (!req.headers.authorization) return next();
  return requireAuth(req, res, (err) => next(err && err.status === 401 ? undefined : err));
}

/** Role-based access control (NFR2): requireRole('admin'), requireRole('employer','admin') */
const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new HttpError(401, 'Please log in to continue.'));
  if (!roles.includes(req.user.role)) return next(new HttpError(403, 'You do not have permission to do this.'));
  next();
};

/**
 * NoSQL-injection guard (NFR2): strips any object key that starts with `$` or
 * contains `.` from body/query/params, so `{ "email": { "$gt": "" } }` can't
 * reach a Mongo query.
 */
function sanitize(obj) {
  if (Array.isArray(obj)) return obj.map(sanitize);
  if (obj && typeof obj === 'object') {
    for (const key of Object.keys(obj)) {
      if (key.startsWith('$') || key.includes('.')) delete obj[key];
      else obj[key] = sanitize(obj[key]);
    }
  }
  return obj;
}
function mongoSanitize(req, _res, next) {
  sanitize(req.body);
  sanitize(req.params);
  // req.query is a getter in some setups — sanitise in place
  if (req.query) sanitize(req.query);
  next();
}

function notFound(req, _res, next) {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong.';
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}.`;
  } else if (err.code === 11000) {
    status = 409;
    message = err.duplicateMessage || 'This record already exists.';
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    message = 'Upload a PDF under 2 MB.';
  }
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({ message });
}

module.exports = { requireAuth, optionalAuth, requireRole, mongoSanitize, notFound, errorHandler };
