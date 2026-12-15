const multer = require('multer');
const { Types } = require('mongoose');
const { Profile, Vacancy, SKILL_CATEGORIES } = require('../models');
const { HttpError, asyncHandler, clean, isObjectId } = require('../utils/http');
const { calculateCompletion } = require('../services/profileService');
const {
  MAX_RESUME_BYTES,
  isValidPdfBuffer,
  uploadResumeFile,
  openResumeStream,
  deleteResumeFile,
} = require('../services/resumeStorageService');

/** FR2 / UC2 / TC08: PDF only (magic bytes + MIME + extension), max 2 MB, memory storage */
const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_BYTES },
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
    if (!req.file || !req.file.buffer) throw new HttpError(400, 'Upload a PDF under 2 MB.');
    if (!isValidPdfBuffer(req.file.buffer)) {
      throw new HttpError(400, 'Invalid PDF file. Upload a valid PDF under 2 MB.');
    }
    const profile = await getOwnProfile(req.user);
    const previousUrl = profile.resumeUrl;
    const uploaded = await uploadResumeFile({ userId: req.user._id, buffer: req.file.buffer });

    profile.resumeName = req.file.originalname.replace(/[^\w.\- ]/g, '_');
    profile.resumeUrl = uploaded.url;
    profile.profileCompletion = calculateCompletion(profile);
    await profile.save();

    if (previousUrl && previousUrl !== uploaded.url) {
      await deleteResumeFile(previousUrl);
    }
    res.json(profile);
  }),
];

/** Helper to stream a stored resume securely with private cache headers. */
async function sendProfileResume(profile, res) {
  if (!profile?.resumeUrl) throw new HttpError(404, 'No resume has been uploaded.');
  const { stream, contentType, size } = await openResumeStream(profile.resumeUrl);
  const safeName = (profile.resumeName || 'resume.pdf').replace(/["\r\n]/g, '_');
  res.setHeader('Content-Type', contentType || 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  if (size) res.setHeader('Content-Length', String(size));
  stream.on('error', (err) => {
    if (!res.headersSent) res.status(500).json({ message: 'Could not read resume.' });
    else res.destroy(err);
  });
  stream.pipe(res);
}

/** GET /api/profile/me/resume — authenticated student access to own resume */
const getMyResume = asyncHandler(async (req, res) => {
  const profile = await getOwnProfile(req.user);
  await sendProfileResume(profile, res);
});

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

module.exports = { getMe, updateMe, uploadResume, getMyResume, sendProfileResume, toggleSavedJob, getOwnProfile };
