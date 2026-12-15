/**
 * Support services (FR7), notifications (FR8), assessments, employer profile,
 * admin (FR9), YouTube video search, and the role-scoped bootstrap payload.
 */
const {
  SupportService, Notification, Assessment, AssessmentResult, Employer, User,
  Vacancy, Referral, Training, Enrollment,
} = require('../models');
const { HttpError, asyncHandler, clean, clientId, isObjectId } = require('../utils/http');
const { getVideosForTopic } = require('../services/youtubeService');
const { calculateCompletion } = require('../services/profileService');
const { notify } = require('../services/notificationService');
const { getOwnProfile } = require('./profileController');
const { toApplication } = require('./referralController');
const { publicUser } = require('./authController');

/* ------------------------------------------------------- support services */
const SERVICE_TYPES = ['skill centre', 'counselling', 'employment exchange'];
function serviceFields(b) {
  const out = {};
  for (const f of ['name', 'description', 'address', 'city', 'phone', 'email', 'website', 'hours']) if (b[f] !== undefined) out[f] = clean(b[f], 500);
  if (b.type !== undefined) out.type = SERVICE_TYPES.includes(b.type) ? b.type : 'skill centre';
  const lat = Number(b.lat ?? b.geo?.coordinates?.[1]);
  const lng = Number(b.lng ?? b.geo?.coordinates?.[0]);
  if (Number.isFinite(lat) && Number.isFinite(lng)) out.geo = { type: 'Point', coordinates: [lng, lat] };
  if (b.active !== undefined) out.active = Boolean(b.active);
  return out;
}

/** GET /api/services?lat=&lng=&radiusKm=10&type= — TC07: services within 10 km */
const listServices = asyncHandler(async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const filter = { active: true };
  if (req.query.all && req.user?.role === 'admin') delete filter.active;
  if (req.query.type && SERVICE_TYPES.includes(req.query.type)) filter.type = req.query.type;
  if (Number.isFinite(lat) && Number.isFinite(lng) && req.query.lat !== undefined) {
    const radiusKm = Math.min(500, Number(req.query.radiusKm) || 10);
    const rows = await SupportService.aggregate([
      { $geoNear: { near: { type: 'Point', coordinates: [lng, lat] }, distanceField: 'distanceM', maxDistance: radiusKm * 1000, query: filter, spherical: true } },
      { $limit: 200 },
    ]);
    return res.json(rows.map(({ _id, __v, ...r }) => ({ id: String(_id), ...r, distanceKm: Math.round(r.distanceM / 100) / 10 })));
  }
  res.json(await SupportService.find(filter).sort({ city: 1, name: 1 }));
});
const createService = asyncHandler(async (req, res) => {
  const f = serviceFields(req.body);
  if (!f.name || !f.type || !f.geo) throw new HttpError(400, 'Name, type, lat and lng are required.');
  res.status(201).json(await SupportService.create({ _id: clientId(req.body), ...f }));
});
const updateService = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid id.');
  const s = await SupportService.findByIdAndUpdate(req.params.id, serviceFields(req.body), { new: true, runValidators: true });
  if (!s) throw new HttpError(404, 'Service not found.');
  res.json(s);
});
const deleteService = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid id.');
  const s = await SupportService.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
  if (!s) throw new HttpError(404, 'Service not found.');
  res.json(s);
});

/* ---------------------------------------------------------- notifications */
const myNotifications = asyncHandler(async (req, res) => {
  res.json(await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50));
});
const markRead = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid id.');
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, { read: true }, { new: true });
  if (!n) throw new HttpError(404, 'Notification not found.');
  res.json(n);
});
const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, read: false }, { read: true });
  res.json({ ok: true });
});

/* ------------------------------------------------------------ assessments */
/** Questions are sent WITHOUT the answer key — grading happens on the server. */
const publicAssessment = (a) => {
  const j = a.toJSON();
  j.questions = j.questions.map(({ correctIndex, explanation, ...q }) => q);
  return j;
};
const listAssessments = asyncHandler(async (_req, res) => {
  res.json((await Assessment.find().sort({ skillName: 1 })).map(publicAssessment));
});
const myResults = asyncHandler(async (req, res) => {
  res.json(await AssessmentResult.find({ userId: req.user._id }).sort({ takenAt: -1 }));
});
/** POST /api/assessments/:id/submit { answers: { [questionId]: optionIndex } } */
const submitAssessment = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid assessment id.');
  const a = await Assessment.findById(req.params.id);
  if (!a) throw new HttpError(404, 'Assessment not found.');
  const answers = req.body.answers && typeof req.body.answers === 'object' ? req.body.answers : {};
  const review = a.questions.map((q) => ({
    questionId: String(q._id),
    selected: Number.isInteger(answers[String(q._id)]) ? answers[String(q._id)] : null,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  }));
  const correct = review.filter((r) => r.selected === r.correctIndex).length;
  const score = Math.round((correct / (a.questions.length || 1)) * 100);
  const passed = score >= a.passingScore;

  const profile = await getOwnProfile(req.user);
  const result = await AssessmentResult.create({
    userId: req.user._id, studentId: String(profile._id), assessmentId: a._id, skillName: a.skillName,
    category: a.category, score, passed, totalQuestions: a.questions.length, correctAnswers: correct,
  });

  // Add / update the skill on the profile; passing verifies it.
  const today = new Date().toISOString().split('T')[0];
  const existing = profile.skills.find((s) => s.name.toLowerCase() === a.skillName.toLowerCase());
  if (existing) Object.assign(existing, { proficiency: score, score, verified: passed || existing.verified, lastAssessed: today });
  else profile.skills.push({ name: a.skillName, category: a.category, proficiency: score, score, verified: passed, lastAssessed: today });
  profile.profileCompletion = calculateCompletion(profile);
  await profile.save();

  res.status(201).json({ result, review, profile });
});

/* ------------------------------------------------------- employer profile */
const EMP_FIELDS = ['companyName', 'logo', 'industry', 'location', 'website', 'description', 'size', 'contact', 'foundedYear'];
const myEmployer = asyncHandler(async (req, res) => {
  const e = await Employer.findOne({ userId: req.user._id });
  if (!e) throw new HttpError(404, 'Employer profile not found.');
  res.json(e);
});
const updateMyEmployer = asyncHandler(async (req, res) => {
  const e = await Employer.findOne({ userId: req.user._id });
  if (!e) throw new HttpError(404, 'Employer profile not found.');
  for (const f of EMP_FIELDS) if (req.body[f] !== undefined) e[f] = clean(req.body[f], f === 'description' ? 3000 : 300);
  if (req.body.orgType) e.orgType = req.body.orgType === 'NGO' ? 'NGO' : 'company';
  // `verified` is deliberately ignored here — employers cannot verify themselves (NFR2).
  await e.save();
  await Vacancy.updateMany({ employerId: e._id }, { companyName: e.companyName, companyLogo: e.logo });
  res.json(e);
});

/* ------------------------------------------------------------------ admin */
const adminEmployers = asyncHandler(async (_req, res) => {
  res.json(await Employer.find().sort({ verified: 1, createdAt: -1 }));
});
/** PATCH /api/admin/employers/:id/verify { approved, reason } */
const verifyEmployer = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid id.');
  const e = await Employer.findById(req.params.id);
  if (!e) throw new HttpError(404, 'Employer not found.');
  e.verified = req.body.approved !== false;
  e.verificationNote = clean(req.body.reason, 500);
  await e.save();
  await notify(e.userId, e.verified ? `${e.companyName} is now a verified employer.` : `Employer verification was declined${e.verificationNote ? `: ${e.verificationNote}` : '.'}`, {
    type: e.verified ? 'success' : 'warning', link: '/employer/company', email: true, subject: 'Employer verification',
  });
  res.json(e);
});
const adminUsers = asyncHandler(async (_req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }).limit(1000));
});
/** PATCH /api/admin/users/:id/status { active } — deactivate / reactivate an account */
const setUserActive = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid id.');
  if (String(req.user._id) === req.params.id) throw new HttpError(400, 'You cannot deactivate your own account.');
  const u = await User.findByIdAndUpdate(req.params.id, { active: req.body.active !== false }, { new: true });
  if (!u) throw new HttpError(404, 'User not found.');
  res.json(u);
});

/** GET /api/admin/analytics — data for the admin charts */
const adminAnalytics = asyncHandler(async (_req, res) => {
  const since = new Date();
  since.setMonth(since.getMonth() - 5, 1);
  since.setHours(0, 0, 0, 0);
  const [byStatus, signups, byVerification, demand, missing, popularTrainings, byRole] = await Promise.all([
    Referral.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    User.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' }, role: '$role' }, count: { $sum: 1 } } },
    ]),
    Vacancy.aggregate([{ $group: { _id: '$verificationStatus', count: { $sum: 1 } } }]),
    Vacancy.aggregate([{ $match: { verified: true, status: 'active' } }, { $unwind: '$requiredSkills' }, { $group: { _id: '$requiredSkills.name', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
    Referral.aggregate([{ $unwind: '$missingSkills' }, { $group: { _id: '$missingSkills', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 8 }]),
    Enrollment.aggregate([
      { $group: { _id: '$trainingId', count: { $sum: 1 }, avgProgress: { $avg: '$progress' } } },
      { $sort: { count: -1 } }, { $limit: 6 },
      { $lookup: { from: 'trainings', localField: '_id', foreignField: '_id', as: 't' } },
    ]),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
  ]);
  const months = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(since);
    d.setMonth(since.getMonth() + i);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const pick = (role) => signups.filter((s) => s._id.y === y && s._id.m === m && s._id.role === role).reduce((a, s) => a + s.count, 0);
    months.push({ month: d.toLocaleString('en-IN', { month: 'short' }), seekers: pick('student'), employers: pick('employer') });
  }
  const STATUS_ORDER = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];
  res.json({
    referralsByStatus: STATUS_ORDER.map((s) => ({ status: s, count: byStatus.find((b) => b._id === s)?.count || 0 })),
    signupsByMonth: months,
    vacanciesByVerification: ['pending', 'approved', 'rejected'].map((s) => ({ status: s, count: byVerification.find((b) => b._id === s)?.count || 0 })),
    topDemandedSkills: demand.map((d) => ({ skill: d._id, count: d.count })),
    topMissingSkills: missing.map((d) => ({ skill: d._id, count: d.count })),
    popularTrainings: popularTrainings.map((p) => ({ title: p.t[0]?.title || 'Removed course', enrollments: p.count, avgProgress: Math.round(p.avgProgress || 0) })),
    usersByRole: byRole.map((r) => ({ role: r._id, count: r.count })),
  });
});
const adminStats = asyncHandler(async (_req, res) => {
  const [seekers, employers, activeVacancies, pendingVacancies, referrals, hires, trainings, enrollments] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'employer' }),
    Vacancy.countDocuments({ verified: true, status: 'active' }),
    Vacancy.countDocuments({ verified: false, verificationStatus: 'pending' }),
    Referral.countDocuments(),
    Referral.countDocuments({ status: 'Selected' }),
    Training.countDocuments({ active: true }),
    Enrollment.countDocuments(),
  ]);
  res.json({ seekers, employers, activeVacancies, pendingVacancies, referrals, hires, trainings, enrollments });
});

/* ---------------------------------------------------------------- videos */
/** GET /api/videos?topic=React.js&max=6 — related YouTube videos (cached in Mongo) */
const searchVideos = asyncHandler(async (req, res) => {
  const topic = clean(req.query.topic, 100);
  if (!topic) throw new HttpError(400, 'topic is required.');
  const max = Math.min(12, Math.max(1, Number(req.query.max) || 6));
  res.json({ topic, videos: await getVideosForTopic(topic, { max }) });
});

/* ------------------------------------------------------------- bootstrap */
/**
 * GET /api/bootstrap — everything the signed-in user's dashboards need, in one
 * round-trip. The React app caches it and keeps its synchronous service API.
 */
const bootstrap = asyncHandler(async (req, res) => {
  const user = req.user;
  const out = { user: await publicUser(user), notifications: await Notification.find({ userId: user._id }).sort({ createdAt: -1 }).limit(50) };

  if (user.role === 'student') {
    const profile = await getOwnProfile(user);
    const [jobs, apps, assessments, results, trainings, enrollments] = await Promise.all([
      Vacancy.find({ verified: true, status: 'active' }).sort({ createdAt: -1 }),
      Referral.find({ seekerId: user._id }).sort({ createdAt: -1 }),
      Assessment.find().sort({ skillName: 1 }),
      AssessmentResult.find({ userId: user._id }).sort({ takenAt: -1 }),
      Training.find({ active: true, cost: 0 }).select('-videos').sort({ title: 1 }),
      Enrollment.find({ userId: user._id }),
    ]);
    Object.assign(out, {
      studentProfile: profile,
      savedJobIds: profile.savedJobIds.map(String),
      jobs, applications: apps.map(toApplication), assessments: assessments.map(publicAssessment),
      assessmentResults: results, trainings, enrollments,
    });
  } else if (user.role === 'employer') {
    const emp = await Employer.findOne({ userId: user._id });
    const [jobs, apps] = emp
      ? await Promise.all([Vacancy.find({ employerId: emp._id }).sort({ createdAt: -1 }), Referral.find({ employerId: emp._id }).sort({ createdAt: -1 })])
      : [[], []];
    Object.assign(out, { employerProfile: emp, jobs, applications: apps.map(toApplication) });
  } else {
    const [users, jobs, apps, employers, trainings, services] = await Promise.all([
      User.find().sort({ createdAt: -1 }).limit(1000),
      Vacancy.find().sort({ createdAt: -1 }),
      Referral.find().sort({ createdAt: -1 }).limit(1000),
      Employer.find().sort({ createdAt: -1 }),
      Training.find().select('-videos').sort({ title: 1 }),
      SupportService.find().sort({ city: 1 }),
    ]);
    Object.assign(out, { users, jobs, applications: apps.map(toApplication), employers, employerProfile: employers[0] || null, trainings, services });
  }
  res.json(out);
});

module.exports = {
  listServices, createService, updateService, deleteService,
  myNotifications, markRead, markAllRead,
  listAssessments, myResults, submitAssessment,
  myEmployer, updateMyEmployer,
  adminEmployers, verifyEmployer, adminUsers, adminStats, setUserActive, adminAnalytics,
  searchVideos, bootstrap,
};
