/**
 * npm run seed            → reset demo data (users, jobs, trainings, …) and load the learning library
 * npm run seed -- --videos → also prefetch & store YouTube videos for every topic/training
 *
 * Learning-library topics are UPSERTED by slug, so their stored YouTube links survive re-seeding.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const bcrypt = require('bcryptjs');
const { connectDB, mongoose } = require('../config/db');
const M = require('../models');
const { computeMatch } = require('../services/matchService');
const { calculateCompletion } = require('../services/profileService');
const data = require('./data/seedData');
const topics = require('./data/learningTopics.json');

const slugify = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
const TECH = new Set([3, 4, 5, 6, 15, 17, 24]);

/** Shorter, YouTube-friendly query from a long checklist line. */
function searchQueryFor(title, order) {
  const base = title.replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
  const short = base.length > 70 ? base.split(/[:;]/)[0] : base;
  return `${short} ${TECH.has(order) ? 'tutorial' : 'explained'}`;
}

async function seedLearningLibrary() {
  let n = 0;
  const ops = [];
  for (const cat of topics) {
    const categorySlug = slugify(cat.category);
    cat.topics.forEach((title, i) => {
      n += 1;
      ops.push({
        updateOne: {
          filter: { slug: `${categorySlug}--${slugify(title)}` },
          update: {
            $set: { category: cat.category, categorySlug, categoryOrder: cat.order, categoryNote: cat.note || undefined, title, order: i + 1 },
            $setOnInsert: { searchQuery: searchQueryFor(title, cat.order), videos: [] },
          },
          upsert: true,
        },
      });
    });
  }
  await M.LearningTopic.bulkWrite(ops);
  console.log(`[seed] learning library: ${topics.length} categories, ${n} topics`);
}

async function seedCore() {
  await Promise.all(
    ['User', 'Profile', 'Employer', 'Vacancy', 'Training', 'Enrollment', 'Referral', 'SupportService', 'Notification', 'Assessment', 'AssessmentResult']
      .map((m) => M[m].deleteMany({}))
  );
  await Promise.all(Object.values(M).filter((m) => m?.syncIndexes).map((m) => m.syncIndexes()));

  const passwordHash = await bcrypt.hash(data.password, 10);
  const users = {};
  for (const u of data.users) {
    const { key, ...rest } = u;
    users[key] = await M.User.create({ ...rest, passwordHash });
  }

  const profiles = {};
  for (const [key, p] of Object.entries(data.profiles)) {
    const u = users[key];
    const doc = { userId: u._id, fullName: u.name, email: u.email, phone: u.phone || '', avatar: u.avatar, ...p };
    doc.profileCompletion = calculateCompletion(doc);
    profiles[key] = await M.Profile.create(doc);
  }

  const employers = {};
  for (const [key, e] of Object.entries(data.employers)) employers[key] = await M.Employer.create({ userId: users[key]._id, ...e });

  const vacancies = {};
  for (const v of data.vacancies) {
    const emp = employers[v.employer];
    const { employer, ...rest } = v;
    vacancies[v.title] = await M.Vacancy.create({
      ...rest, employerId: emp._id, companyName: emp.companyName, companyLogo: emp.logo,
      verificationStatus: v.verified ? 'approved' : 'pending',
    });
  }

  await M.Training.insertMany(data.trainings.map((t) => ({ location: 'Online', ...t, cost: 0 })));
  await M.SupportService.insertMany(data.services.map(({ coordinates, ...s }) => ({ ...s, geo: { type: 'Point', coordinates } })));
  await M.Assessment.insertMany(data.assessments);

  for (const a of data.applications) {
    const v = vacancies[a.vacancy];
    const p = profiles[a.student];
    const u = users[a.student];
    const { score, missing } = computeMatch(v.requiredSkills, p.skills);
    const history = [{ status: 'Applied', at: new Date(Date.now() - 5 * 864e5) }];
    if (a.status !== 'Applied') history.push({ status: a.status, at: new Date(Date.now() - 2 * 864e5), note: a.notes });
    await M.Referral.create({
      seekerId: u._id, profileId: p._id, vacancyId: v._id, employerId: v.employerId, matchScore: score, missingSkills: missing,
      status: a.status, history, notes: a.notes, jobTitle: v.title, companyName: v.companyName, companyLogo: v.companyLogo,
      jobLocation: v.location, jobType: v.type, studentName: p.fullName, studentEmail: p.email, studentAvatar: p.avatar,
    });
    v.applicantsCount += 1;
    await v.save();
    await M.Notification.create({ userId: u._id, message: `Your application for ${v.title} is: ${a.status}.`, type: 'info', link: '/student/applications' });
  }
  await M.Notification.create({ userId: users.admin._id, message: 'Two vacancies are waiting for verification.', type: 'warning', link: '/admin/dashboard' });

  console.log(`[seed] users=${data.users.length} vacancies=${data.vacancies.length} trainings=${data.trainings.length} services=${data.services.length} assessments=${data.assessments.length}`);
  console.log(`[seed] demo logins (password "${data.password}"): ${data.users.map((u) => `${u.email} (${u.role})`).join(', ')}`);
}

(async () => {
  try {
    await connectDB();
    await seedCore();
    await seedLearningLibrary();
    if (process.argv.includes('--videos')) await require('./fetchVideos').run();
  } catch (e) {
    console.error('[seed] failed:', e);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
