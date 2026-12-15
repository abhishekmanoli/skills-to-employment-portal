const { Types } = require('mongoose');

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Wraps an async controller so thrown errors reach the error middleware. */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const isObjectId = (v) => typeof v === 'string' && Types.ObjectId.isValid(v) && /^[a-f0-9]{24}$/i.test(v);

/**
 * The frontend generates ObjectId-shaped ids for optimistic updates.
 * Accept them when valid; otherwise let Mongo create one.
 */
const clientId = (body) => (body && isObjectId(body.id) ? new Types.ObjectId(body.id) : new Types.ObjectId());

/** Copies only whitelisted keys from `src` — prevents mass-assignment (e.g. role, verified). */
const pick = (src = {}, keys = []) =>
  keys.reduce((acc, k) => {
    if (src[k] !== undefined) acc[k] = src[k];
    return acc;
  }, {});

const str = (v, max = 5000) => (typeof v === 'string' ? v.trim().slice(0, max) : v == null ? undefined : String(v).slice(0, max));

/** Strips < and > to neutralise stored-XSS payloads in free-text fields. */
const clean = (v, max) => {
  const s = str(v, max);
  return typeof s === 'string' ? s.replace(/[<>]/g, '') : s;
};

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { HttpError, asyncHandler, isObjectId, clientId, pick, str, clean, escapeRegex };
