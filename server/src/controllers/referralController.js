const { Referral, Vacancy, Employer, Profile, REFERRAL_STATUSES } = require('../models');
const { HttpError, asyncHandler, clean, clientId, isObjectId } = require('../utils/http');
const { computeMatch } = require('../services/matchService');
const { notify } = require('../services/notificationService');
const { getOwnProfile, sendProfileResume } = require('./profileController');

/** Shape matching the React `Application` type. */
const toApplication = (r) => {
  const j = r.toJSON ? r.toJSON() : r;
  return {
    ...j,
    jobId: String(j.vacancyId),
    studentId: String(j.profileId),
    appliedAt: j.createdAt,
    updatedAt: j.updatedAt,
  };
};

/** POST /api/referrals { vacancyId } — UC6 (TC05 duplicate → 409, TC10 unverified → 400) */
const apply = asyncHandler(async (req, res) => {
  const vacancyId = req.body.vacancyId || req.body.jobId;
  if (!isObjectId(vacancyId)) throw new HttpError(400, 'Invalid vacancy id.');
  const v = await Vacancy.findById(vacancyId);
  if (!v || !v.verified) throw new HttpError(400, 'This vacancy is not verified yet, so applications are not open.');
  if (v.status !== 'active') throw new HttpError(400, 'This vacancy is closed.');

  if (await Referral.exists({ seekerId: req.user._id, vacancyId })) {
    throw new HttpError(409, 'You have already applied to this job');
  }

  const profile = await getOwnProfile(req.user);
  const { score, missing } = computeMatch(v.requiredSkills, profile.skills);

  let referral;
  try {
    referral = await Referral.create({
      _id: clientId(req.body),
      seekerId: req.user._id,
      profileId: profile._id,
      vacancyId: v._id,
      employerId: v.employerId,
      matchScore: score,
      missingSkills: missing,
      status: 'Applied',
      history: [{ status: 'Applied', at: new Date() }],
      jobTitle: v.title,
      companyName: v.companyName,
      companyLogo: v.companyLogo,
      jobLocation: v.location,
      jobType: v.type,
      studentName: profile.fullName || req.user.name,
      studentEmail: profile.email || req.user.email,
      studentAvatar: profile.avatar,
    });
  } catch (e) {
    if (e.code === 11000) throw new HttpError(409, 'You have already applied to this job');
    throw e;
  }

  v.applicantsCount += 1;
  await v.save();

  const emp = await Employer.findById(v.employerId).select('userId').lean();
  if (emp) await notify(emp.userId, `${referral.studentName} applied for ${v.title} (${score}% match).`, { link: '/employer/candidates' });
  await notify(req.user._id, `Application submitted for ${v.title} at ${v.companyName}.`, { type: 'success', link: '/student/applications' });

  res.status(201).json(toApplication(referral));
});

/** GET /api/referrals/me — seeker's referrals with status timeline (US06) */
const mine = asyncHandler(async (req, res) => {
  const rows = await Referral.find({ seekerId: req.user._id }).sort({ createdAt: -1 });
  res.json(rows.map(toApplication));
});

/** GET /api/employer/applicants?vacancyId= — employer's applicants */
const applicants = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'employer') {
    const emp = await Employer.findOne({ userId: req.user._id }).select('_id').lean();
    if (!emp) throw new HttpError(403, 'Employer profile not found.');
    filter.employerId = emp._id;
  }
  if (isObjectId(req.query.vacancyId)) filter.vacancyId = req.query.vacancyId;
  const rows = await Referral.find(filter).sort({ matchScore: -1, createdAt: -1 });
  res.json(rows.map(toApplication));
});

/**
 * PATCH /api/referrals/:id/status { status, notes } — UC10 / TC12
 * Only the employer that owns the vacancy (or an admin) may change it.
 */
const updateStatus = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid referral id.');
  const { status } = req.body;
  if (!REFERRAL_STATUSES.includes(status)) {
    throw new HttpError(400, `Status must be one of: ${REFERRAL_STATUSES.join(', ')}`);
  }
  const r = await Referral.findById(req.params.id);
  if (!r) throw new HttpError(404, 'Referral not found.');

  if (req.user.role === 'employer') {
    const emp = await Employer.findOne({ userId: req.user._id }).select('_id').lean();
    if (!emp || String(emp._id) !== String(r.employerId)) throw new HttpError(403, 'This applicant is not for one of your vacancies.');
  }
  if (['Selected', 'Rejected'].includes(r.status) && r.status !== status && req.user.role !== 'admin') {
    throw new HttpError(400, `This application is already final (${r.status}).`);
  }

  const notes = req.body.notes !== undefined ? clean(req.body.notes, 1000) : undefined;
  const changed = r.status !== status;
  r.status = status;
  if (notes !== undefined) r.notes = notes;
  if (changed) r.history.push({ status, at: new Date(), note: notes });
  await r.save();

  if (changed) {
    await notify(r.seekerId, `Your application for ${r.jobTitle} at ${r.companyName} is now: ${status}.`, {
      type: status === 'Rejected' ? 'warning' : 'success',
      link: '/student/applications',
      email: true,
      subject: `Application update: ${status}`,
    });
  }
  res.json(toApplication(r));
});

/** GET /api/referrals/:id/resume — authenticated employer (vacancy owner) or admin */
const getApplicantResume = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid referral id.');
  const r = await Referral.findById(req.params.id);
  if (!r) throw new HttpError(404, 'Referral not found.');

  if (req.user.role === 'employer') {
    const emp = await Employer.findOne({ userId: req.user._id }).select('_id').lean();
    if (!emp || String(emp._id) !== String(r.employerId)) {
      throw new HttpError(403, 'You do not have permission to view this resume.');
    }
  }

  const profile = await Profile.findById(r.profileId);
  await sendProfileResume(profile, res);
});

module.exports = { apply, mine, applicants, updateStatus, getApplicantResume, toApplication };
