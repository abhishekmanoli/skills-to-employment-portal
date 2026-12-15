const { Training, Enrollment } = require('../models');
const { HttpError, asyncHandler, clean, clientId, escapeRegex, isObjectId } = require('../utils/http');
const { getVideosForTopic } = require('../services/youtubeService');

function trainingFields(b) {
  const out = {};
  for (const f of ['title', 'provider', 'location', 'link', 'videoTopic']) if (b[f] !== undefined) out[f] = clean(b[f], 300);
  if (b.description !== undefined) out.description = clean(b.description, 3000);
  if (b.skillTags !== undefined) out.skillTags = (Array.isArray(b.skillTags) ? b.skillTags : String(b.skillTags).split(','))
    .map((s) => clean(s, 60)).filter(Boolean).slice(0, 15);
  if (b.mode !== undefined) out.mode = b.mode === 'offline' ? 'offline' : 'online';
  if (b.level !== undefined && ['Beginner', 'Intermediate', 'Advanced'].includes(b.level)) out.level = b.level;
  if (b.durationWeeks !== undefined) out.durationWeeks = Math.max(1, Math.min(104, Number(b.durationWeeks) || 1));
  if (b.active !== undefined) out.active = Boolean(b.active);
  return out;
}

/** GET /api/trainings?skill=&mode=&location=&q= — FR3 / UC3 / TC11 (cost = 0 only) */
const list = asyncHandler(async (req, res) => {
  const filter = { cost: 0, active: true };
  if (req.user?.role === 'admin' && req.query.all) delete filter.active;
  if (req.query.skill) filter.skillTags = new RegExp(escapeRegex(String(req.query.skill).slice(0, 60)), 'i');
  if (req.query.mode && ['online', 'offline'].includes(req.query.mode)) filter.mode = req.query.mode;
  if (req.query.location) filter.location = new RegExp(escapeRegex(String(req.query.location).slice(0, 60)), 'i');
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 80)), 'i');
    filter.$or = [{ title: rx }, { provider: rx }, { skillTags: rx }];
  }
  res.json(await Training.find(filter).sort({ title: 1 }));
});

/** GET /api/trainings/:id — includes YouTube videos (fetched + stored on first view) */
const getOne = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid training id.');
  const t = await Training.findById(req.params.id);
  if (!t) throw new HttpError(404, 'Training not found.');
  if (!t.videos?.length) {
    const videos = await getVideosForTopic(t.videoTopic || t.skillTags[0] || t.title, { max: 6 }).catch(() => []);
    if (videos.length) {
      t.videos = videos;
      t.videosFetchedAt = new Date();
      await t.save();
    }
  }
  res.json(t);
});

const create = asyncHandler(async (req, res) => {
  const f = trainingFields(req.body);
  if (!f.title || !f.provider) throw new HttpError(400, 'Title and provider are required.');
  res.status(201).json(await Training.create({ _id: clientId(req.body), ...f, cost: 0 }));
});

const update = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid training id.');
  const t = await Training.findByIdAndUpdate(req.params.id, trainingFields(req.body), { new: true, runValidators: true });
  if (!t) throw new HttpError(404, 'Training not found.');
  res.json(t);
});

/** DELETE = deactivate (keeps enrollments history intact) */
const remove = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid training id.');
  const t = await Training.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
  if (!t) throw new HttpError(404, 'Training not found.');
  res.json(t);
});

/** POST /api/trainings/:id/enroll — UC4 (already enrolled → returns existing) */
const enroll = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid training id.');
  const t = await Training.findOne({ _id: req.params.id, active: true, cost: 0 });
  if (!t) throw new HttpError(404, 'This course is not available.');
  const existing = await Enrollment.findOne({ userId: req.user._id, trainingId: t._id });
  if (existing) return res.status(200).json({ enrollment: existing, alreadyEnrolled: true });
  const enrollment = await Enrollment.create({ userId: req.user._id, trainingId: t._id, progress: 0 });
  res.status(201).json({ enrollment, alreadyEnrolled: false });
});

/** GET /api/trainings/enrollments/me */
const myEnrollments = asyncHandler(async (req, res) => {
  const rows = await Enrollment.find({ userId: req.user._id }).populate('trainingId', '-videos').sort({ enrolledAt: -1 });
  res.json(rows.map((e) => {
    const j = e.toJSON();
    j.training = j.trainingId;
    j.trainingId = j.training?.id;
    return j;
  }));
});

/** PATCH /api/trainings/enrollments/:id { progress, completedVideoId } */
const updateProgress = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid enrollment id.');
  const e = await Enrollment.findOne({ _id: req.params.id, userId: req.user._id });
  if (!e) throw new HttpError(404, 'Enrollment not found.');
  if (req.body.progress !== undefined) e.progress = Math.max(0, Math.min(100, Number(req.body.progress) || 0));
  if (typeof req.body.completedVideoId === 'string' && !e.completedVideoIds.includes(req.body.completedVideoId)) {
    e.completedVideoIds.push(req.body.completedVideoId.slice(0, 20));
    const t = await Training.findById(e.trainingId).select('videos').lean();
    const total = t?.videos?.length || 0;
    if (total) e.progress = Math.max(e.progress, Math.round((e.completedVideoIds.length / total) * 100));
  }
  await e.save();
  res.json(e);
});

module.exports = { list, getOne, create, update, remove, enroll, myEnrollments, updateProgress };
