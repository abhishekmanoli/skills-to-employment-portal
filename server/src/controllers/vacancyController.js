const { Vacancy, Employer, Profile, Referral } = require('../models');
const { HttpError, asyncHandler, clean, clientId, escapeRegex, isObjectId } = require('../utils/http');
const { computeMatch } = require('../services/matchService');
const { notify } = require('../services/notificationService');

const TYPES = ['Full-time', 'Internship', 'Part-time', 'Remote'];
const LEVELS = ['Entry', 'Mid', 'Senior'];

function vacancyFields(b) {
  const out = {};
  for (const f of ['title', 'location', 'salaryRange', 'deadline']) if (b[f] !== undefined) out[f] = clean(b[f], 200);
  if (b.description !== undefined) out.description = clean(b.description, 5000);
  if (b.type !== undefined) out.type = TYPES.includes(b.type) ? b.type : 'Full-time';
  if (b.experienceLevel !== undefined) out.experienceLevel = LEVELS.includes(b.experienceLevel) ? b.experienceLevel : 'Entry';
  if (b.requiredSkills !== undefined) {
    out.requiredSkills = (Array.isArray(b.requiredSkills) ? b.requiredSkills : [])
      .slice(0, 20)
      .map((s) => (typeof s === 'string' ? { name: s } : s))
      .map((s) => ({ name: clean(s?.name, 60), minimumProficiency: Math.max(0, Math.min(100, Number(s?.minimumProficiency) || 60)) }))
      .filter((s) => s.name);
  }
  for (const f of ['qualifications', 'responsibilities'])
    if (b[f] !== undefined) out[f] = (Array.isArray(b[f]) ? b[f] : []).slice(0, 30).map((x) => clean(x, 500)).filter(Boolean);
  return out;
}

async function getOwnEmployer(user) {
  const emp = await Employer.findOne({ userId: user._id });
  if (!emp) throw new HttpError(403, 'Employer profile not found.');
  return emp;
}

/** Loads a vacancy and checks the caller owns it (or is admin). TC06 → 403 for seekers. */
async function loadOwnedVacancy(req) {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid vacancy id.');
  const v = await Vacancy.findById(req.params.id);
  if (!v) throw new HttpError(404, 'Vacancy not found.');
  if (req.user.role === 'admin') return v;
  const emp = await getOwnEmployer(req.user);
  if (String(v.employerId) !== String(emp._id)) throw new HttpError(403, 'You can only manage your own vacancies.');
  return v;
}

/**
 * GET /api/vacancies?q=&skill=&location=&type=&mine=1
 * Seekers / public: verified + active only (FR4, TC04).
 * Employer with mine=1: own vacancies incl. pending. Admin: everything (?verified=false for queue).
 */
const list = asyncHandler(async (req, res) => {
  const filter = {};
  const role = req.user?.role;
  if (role === 'employer' && req.query.mine) {
    filter.employerId = (await getOwnEmployer(req.user))._id;
  } else if (role === 'admin') {
    if (req.query.verified === 'false') filter.verified = false;
    if (req.query.verified === 'true') filter.verified = true;
  } else {
    filter.verified = true;
    filter.status = 'active';
  }
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 80)), 'i');
    filter.$or = [{ title: rx }, { companyName: rx }, { description: rx }];
  }
  if (req.query.skill) filter['requiredSkills.name'] = new RegExp(escapeRegex(String(req.query.skill).slice(0, 60)), 'i');
  if (req.query.location) filter.location = new RegExp(escapeRegex(String(req.query.location).slice(0, 60)), 'i');
  if (req.query.type && TYPES.includes(req.query.type)) filter.type = req.query.type;

  const rows = await Vacancy.find(filter).sort({ createdAt: -1 }).limit(500);
  res.json(rows);
});

const getOne = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid vacancy id.');
  const v = await Vacancy.findById(req.params.id);
  const isPrivileged = req.user && ['admin', 'employer'].includes(req.user.role);
  if (!v || (!v.verified && !isPrivileged)) throw new HttpError(404, 'Vacancy not found.');
  res.json(v);
});

/** POST /api/vacancies — UC9: saved with verified=false, appears in admin queue */
const create = asyncHandler(async (req, res) => {
  const emp = await getOwnEmployer(req.user);
  const fields = vacancyFields(req.body);
  if (!fields.title) throw new HttpError(400, 'Vacancy title is required.');
  if (!fields.requiredSkills?.length) throw new HttpError(400, 'Add at least one required skill.');
  const v = await Vacancy.create({
    _id: clientId(req.body),
    ...fields,
    employerId: emp._id,
    companyName: emp.companyName,
    companyLogo: emp.logo,
    status: 'active',
    verified: false,
    verificationStatus: 'pending',
  });
  res.status(201).json(v);
});

/** PUT /api/vacancies/:id — owner edits; any edit sends it back for re-verification */
const update = asyncHandler(async (req, res) => {
  const v = await loadOwnedVacancy(req);
  Object.assign(v, vacancyFields(req.body));
  if (req.body.status && ['active', 'closed'].includes(req.body.status)) v.status = req.body.status;
  if (req.user.role !== 'admin' && v.isModified() && v.modifiedPaths().some((p) => p !== 'status')) {
    v.verified = false;
    v.verificationStatus = 'pending';
  }
  await v.save();
  res.json(v);
});

const close = asyncHandler(async (req, res) => {
  const v = await loadOwnedVacancy(req);
  v.status = 'closed';
  await v.save();
  res.json(v);
});

const remove = asyncHandler(async (req, res) => {
  const v = await loadOwnedVacancy(req);
  await Referral.deleteMany({ vacancyId: v._id });
  await v.deleteOne();
  res.json({ message: 'Vacancy deleted.' });
});

/**
 * PATCH /api/vacancies/:id/verify { approved: boolean, reason?: string } — Admin only (UC11, TC09)
 * On approval, seekers with ≥50 % match get a "new matching vacancy" notification (FR8).
 */
const verify = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.id)) throw new HttpError(400, 'Invalid vacancy id.');
  const v = await Vacancy.findById(req.params.id);
  if (!v) throw new HttpError(404, 'Vacancy not found.');
  const approved = req.body.approved !== false;
  const reason = clean(req.body.reason, 500);

  v.verified = approved;
  v.verificationStatus = approved ? 'approved' : 'rejected';
  v.verificationNote = reason;
  await v.save();

  const emp = await Employer.findById(v.employerId);
  if (emp) {
    await notify(
      emp.userId,
      approved
        ? `Your vacancy "${v.title}" was verified and is now visible to job seekers.`
        : `Your vacancy "${v.title}" was rejected${reason ? `: ${reason}` : '.'}`,
      { type: approved ? 'success' : 'warning', link: '/employer/jobs', email: true, subject: 'Vacancy verification update' }
    );
  }

  if (approved && v.status === 'active') {
    const profiles = await Profile.find({ 'skills.0': { $exists: true } }).select('userId skills').lean();
    await Promise.all(
      profiles
        .filter((p) => computeMatch(v.requiredSkills, p.skills).score >= 50)
        .map((p) =>
          notify(p.userId, `New matching vacancy: ${v.title} at ${v.companyName}`, { type: 'info', link: '/student/jobs' })
        )
    );
  }
  res.json(v);
});

module.exports = { list, getOne, create, update, close, remove, verify, getOwnEmployer };
