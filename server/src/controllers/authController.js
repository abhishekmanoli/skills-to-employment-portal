const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Profile, Employer } = require('../models');
const { HttpError, asyncHandler, clean } = require('../utils/http');
const { sendEmail } = require('../services/notificationService');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new HttpError(500, 'Server authentication secret is not configured.');
  }
  return jwt.sign({ sub: String(user._id), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/** Shape expected by the React `User` type (adds studentId / companyId links). */
async function publicUser(user) {
  const u = user.toJSON();
  if (user.role === 'student') {
    const p = await Profile.findOne({ userId: user._id }).select('_id').lean();
    if (p) u.studentId = String(p._id);
  } else if (user.role === 'employer') {
    const e = await Employer.findOne({ userId: user._id }).select('_id').lean();
    if (e) u.companyId = String(e._id);
  }
  return u;
}

/** POST /api/auth/register — FR1 (admins cannot self-register: NFR2) */
const register = asyncHandler(async (req, res) => {
  const name = clean(req.body.name, 100);
  const email = clean(req.body.email, 200)?.toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const role = req.body.role === 'employer' ? 'employer' : 'student';

  if (!name || !email || !password) throw new HttpError(400, 'Name, email and password are required.');
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Please enter a valid email address.');
  if (password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters long.');
  if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists.');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role,
    title: clean(req.body.title, 100) || (role === 'student' ? 'Job Seeker' : 'Hiring Manager'),
    phone: clean(req.body.phone, 30),
  });

  if (role === 'student') {
    await Profile.create({ userId: user._id, fullName: name, email, phone: user.phone || '' });
  } else {
    await Employer.create({
      userId: user._id,
      companyName: clean(req.body.companyName, 150) || `${name}'s Organisation`,
      orgType: req.body.orgType === 'NGO' ? 'NGO' : 'company',
      verified: false, // employers cannot verify themselves — admin does (FR9)
    });
  }

  res.status(201).json({ token: signToken(user), user: await publicUser(user) });
});

/** POST /api/auth/login — returns JWT (TC02: wrong password → 401) */
const login = asyncHandler(async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!email || !password) throw new HttpError(400, 'Email and password are required.');

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Invalid credentials');
  }
  if (user.active === false) throw new HttpError(403, 'This account has been deactivated. Contact the administrator.');
  user.lastLoginAt = new Date();
  await user.save();
  res.json({ token: signToken(user), user: await publicUser(user) });
});

/** GET /api/auth/me */
const me = asyncHandler(async (req, res) => {
  res.json({ user: await publicUser(req.user) });
});

/** POST /api/auth/forgot-password — always 200 so emails can't be enumerated */
const forgotPassword = asyncHandler(async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const user = email ? await User.findOne({ email }) : null;
  if (user) {
    const token = crypto.randomBytes(24).toString('hex');
    user.resetToken = crypto.createHash('sha256').update(token).digest('hex');
    user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    const primaryOrigin = (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
      .split(',')[0]
      .trim()
      .replace(/\/+$/, '');
    const link = `${primaryOrigin}/reset-password?token=${token}`;
    await sendEmail(user.email, 'Reset your SkillBridge password', `Reset your password (valid 30 min): ${link}`);
  }
  res.json({ message: 'If that email is registered, a reset link has been sent.' });
});

/** POST /api/auth/reset-password { token, password } */
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (typeof token !== 'string' || typeof password !== 'string' || password.length < 6) {
    throw new HttpError(400, 'A valid token and a password of 6+ characters are required.');
  }
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({ resetToken: hash, resetTokenExpires: { $gt: new Date() } });
  if (!user) throw new HttpError(400, 'Reset link is invalid or has expired.');
  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetToken = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  res.json({ message: 'Password updated. You can now log in.' });
});

module.exports = { register, login, me, forgotPassword, resetPassword, publicUser, signToken };
