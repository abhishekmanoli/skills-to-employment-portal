const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { Types } = require('mongoose');
const { Profile, Vacancy, SKILL_CATEGORIES } = require('../models');
const { HttpError, asyncHandler, clean, isObjectId } = require('../utils/http');
const { calculateCompletion } = require('../services/profileService');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

/** FR2 / UC2 / TC08: PDF only, max 2 MB */
const resumeUpload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, _file, cb) => cb(null, `resume_${req.user._id}_${Date.now()}.pdf`),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== 'application/pdf' || !/\.pdf$/i.test(file.originalname)) {
      return cb(new HttpError(400, 'Upload a PDF under 2 MB.'));
    }
    cb(null, true);
  },
}).single('resume');

async function getOwnProfile(user) {
  let profile = await Profile.findOne({ userId: user._id });
  if (!profile) profile = await Profile.create({ userId: user._id, fullName: user.name, email: user.email });
  return profile;
}

/** Map frontend sub-items ({id:'..', ...}) to sub-docs, keeping ObjectId-shaped ids. */
const mapItems = (arr, fields, max = 50) =>
  (Array.isArray(arr) ? arr.slice(0, max) : []).map((item) => {
    const out = { _id: isObjectId(item?.id) ? new Types.ObjectId(item.id) : new Types.ObjectId() };
    for (const [f, kind] of Object.entries(fields)) {
      const v = item?.[f];
      if (v === undefined || v === null) continue;
      if (kind === 'num') out[f] = Math.max(0, Math.min(100, Number(v) || 0));
      else if (kind === 'bool') out[f] = Boolean(v);
      else if (kind === 'arr') out[f] = (Array.isArray(v) ? v : []).map((x) => clean(x, 60)).filter(Boolean);
      else out[f] = clean(v, kind === 'long' ? 3000 : 300);
    }
    return out;
  });

/** GET /api/profile/me */
const getMe = asyncHandler(async (req, res) => {
  res.json(await getOwnProfile(req.user));
});

/** PUT /api/profile/me — replaces editable fields (role/userId can't be changed) */
const updateMe = asyncHandler(async (req, res) => {
  const profile = await getOwnProfile(req.user);
  const b = req.body || {};

  for (const f of ['fullName', 'phone', 'location', 'avatar']) if (b[f] !== undefined) profile[f] = clean(b[f], 300);
  if (b.bio !== undefined) profile.bio = clean(b.bio, 3000);
  if (b.resumeName !== undefined) profile.resumeName = clean(b.resumeName, 200);

  if (b.skills !== undefined) {
    const skills = mapItems(b.skills, {
      name: 'str', category: 'str', proficiency: 'num', verified: 'bool', score: 'num', lastAssessed: 'str',
    });
    // De-duplicate by name and coerce unknown categories.
    const seen = new Set();
    profile.skills = skills.filter((s) => {
      if (!s.name) return false;
      const k = s.name.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      if (!SKILL_CATEGORIES.includes(s.category)) s.category = 'General';
      return true;
    });
  }
  if (b.education !== undefined)
    profile.education = mapItems(b.education, { institution: 'str', degree: 'str', fieldOfStudy: 'str', startYear: 'str', endYear: 'str', grade: 'str' });
  if (b.projects !== undefined)
    profile.projects = mapItems(b.projects, { title: 'str', description: 'long', technologies: 'arr', liveUrl: 'str', githubUrl: 'str' });
  if (b.certifications !== undefined)
    profile.certifications = mapItems(b.certifications, { name: 'str', issuer: 'str', issueDate: 'str', credentialUrl: 'str' });
  if (b.experience !== undefined)
    profile.experience = mapItems(b.experience, {
      title: 'str', company: 'str', location: 'str', startDate: 'str', endDate: 'str', current: 'bool', description: 'long',
    });

  profile.profileCompletion = calculateCompletion(profile);
  await profile.save();
  res.json(profile);
});

/** POST /api/profile/me/resume (multipart field "resume") */
const uploadResume = [
  (req, res, next) => resumeUpload(req, res, (err) => (err ? next(err) : next())),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Upload a PDF under 2 MB.');
    const profile = await getOwnProfile(req.user);
    profile.resumeName = req.file.originalname.replace(/[^\w.\- ]/g, '_');
    profile.resumeUrl = `/uploads/${req.file.filename}`;
    profile.profileCompletion = calculateCompletion(profile);
    await profile.save();
    res.json(profile);
  }),
];

/** PUT /api/profile/me/saved-jobs/:jobId — toggles a bookmark */
const toggleSavedJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  if (!isObjectId(jobId)) throw new HttpError(400, 'Invalid job id.');
  if (!(await Vacancy.exists({ _id: jobId }))) throw new HttpError(404, 'Vacancy not found.');
  const profile = await getOwnProfile(req.user);
  const idx = profile.savedJobIds.findIndex((id) => String(id) === jobId);
  if (idx >= 0) profile.savedJobIds.splice(idx, 1);
  else profile.savedJobIds.push(jobId);
  await profile.save();
  res.json({ saved: idx < 0, savedJobIds: profile.savedJobIds.map(String) });
});

module.exports = { getMe, updateMe, uploadResume, toggleSavedJob, getOwnProfile };
