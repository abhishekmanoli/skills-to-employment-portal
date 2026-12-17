/**
 * Test cases TC01–TC12 from the Review-01 report (section 14).
 * Runs against a separate database "skillbridge_test" — real data is untouched.
 *   npm test
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });
process.env.NODE_ENV = 'test';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const { connectDB, mongoose } = require('../src/config/db');
const { createApp } = require('../src/app');
const M = require('../src/models');
const { computeMatch } = require('../src/services/matchService');

const app = createApp();
const PW = 'Test@1234';
let seekerToken, employerToken, adminToken, vacancy, unverified;

const login = async (email) => (await request(app).post('/api/auth/login').send({ email, password: PW })).body.token;

before(async () => {
  const uri = process.env.MONGO_URI.replace(/\/[^/?]+(\?|$)/, '/skillbridge_test$1');
  assert.ok(/\/skillbridge_test(\?|$)/.test(uri), 'Tests must run against the isolated skillbridge_test database');
  await connectDB(uri);
  await mongoose.connection.db.dropDatabase();
  await Promise.all(Object.values(M).filter((m) => m?.syncIndexes).map((m) => m.syncIndexes()));

  const hash = await bcrypt.hash(PW, 10);
  const [emp, adm] = await M.User.create([
    { name: 'Ananya Iyer', email: 'emp@test.io', passwordHash: hash, role: 'employer' },
    { name: 'Rajesh Hiremath', email: 'admin@test.io', passwordHash: hash, role: 'admin' },
  ]);
  const employer = await M.Employer.create({ userId: emp._id, companyName: 'TestCo', verified: true });
  vacancy = await M.Vacancy.create({
    employerId: employer._id, companyName: 'TestCo', title: 'Web Dev', verified: true,
    requiredSkills: ['HTML', 'CSS', 'JS', 'React'].map((name) => ({ name })),
  });
  unverified = await M.Vacancy.create({ employerId: employer._id, companyName: 'TestCo', title: 'Hidden Job', verified: false, requiredSkills: [{ name: 'HTML' }] });
  await M.Training.create([
    { title: 'Free React', provider: 'X', skillTags: ['React'], cost: 0 },
    { title: 'Paid React', provider: 'Y', skillTags: ['React'], cost: 0, active: false },
  ]);
  await M.SupportService.create([
    { name: 'Belagavi Centre', type: 'skill centre', geo: { type: 'Point', coordinates: [74.5089, 15.8521] } },
    { name: 'Bengaluru Centre', type: 'skill centre', geo: { type: 'Point', coordinates: [77.5946, 12.9716] } },
  ]);
  employerToken = await login('emp@test.io');
  adminToken = await login('admin@test.io');
});

after(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
});

test('TC01 register with valid data → 201 + JWT', async () => {
  const res = await request(app).post('/api/auth/register').send({ name: 'Seeker', email: 'seeker@test.io', password: PW, role: 'student' });
  assert.equal(res.status, 201);
  assert.ok(res.body.token);
  seekerToken = res.body.token;
});

test('TC02 login with wrong password → 401 Invalid credentials', async () => {
  const res = await request(app).post('/api/auth/login').send({ email: 'seeker@test.io', password: 'wrong' });
  assert.equal(res.status, 401);
  assert.equal(res.body.message, 'Invalid credentials');
});

test('TC03 match score: [HTML,CSS] vs [HTML,CSS,JS,React] = 50 %, missing [JS,React]', async () => {
  assert.deepEqual(computeMatch(['HTML', 'CSS', 'JS', 'React'], ['HTML', 'CSS']), { score: 50, matched: ['HTML', 'CSS'], missing: ['JS', 'React'] });
  await request(app).put('/api/profile/me').set('Authorization', `Bearer ${seekerToken}`)
    .send({ skills: [{ name: 'HTML', proficiency: 70 }, { name: 'CSS', proficiency: 70 }] }).expect(200);
  const res = await request(app).get('/api/match').set('Authorization', `Bearer ${seekerToken}`).expect(200);
  const r = res.body.results.find((x) => x.vacancy.title === 'Web Dev');
  assert.equal(r.score, 50);
  assert.deepEqual(r.missing, ['JS', 'React']);
  assert.equal(r.suggestedTrainings.find((s) => s.skill === 'React').trainings[0].title, 'Free React');
});

test('TC04 unverified vacancy is hidden from seekers', async () => {
  const res = await request(app).get('/api/vacancies').set('Authorization', `Bearer ${seekerToken}`).expect(200);
  assert.ok(!res.body.some((v) => v.title === 'Hidden Job'));
});

test('TC05 duplicate application → 409', async () => {
  await request(app).post('/api/referrals').set('Authorization', `Bearer ${seekerToken}`).send({ vacancyId: String(vacancy._id) }).expect(201);
  const res = await request(app).post('/api/referrals').set('Authorization', `Bearer ${seekerToken}`).send({ vacancyId: String(vacancy._id) });
  assert.equal(res.status, 409);
});

test('TC06 seeker cannot edit a vacancy → 403', async () => {
  await request(app).put(`/api/vacancies/${vacancy._id}`).set('Authorization', `Bearer ${seekerToken}`).send({ title: 'x' }).expect(403);
});

test('TC07 nearby services within 10 km of Belagavi', async () => {
  const res = await request(app).get('/api/services?lat=15.85&lng=74.50&radiusKm=10').expect(200);
  assert.deepEqual(res.body.map((s) => s.name), ['Belagavi Centre']);
});

test('TC08 resume over 2 MB is rejected', async () => {
  const big = Buffer.alloc(2 * 1024 * 1024 + 10, 0x20);
  const res = await request(app).post('/api/profile/me/resume').set('Authorization', `Bearer ${seekerToken}`)
    .attach('resume', big, { filename: 'big.pdf', contentType: 'application/pdf' });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /2 MB/);
});

test('TC09 employer cannot verify own vacancy → 403', async () => {
  await request(app).patch(`/api/vacancies/${unverified._id}/verify`).set('Authorization', `Bearer ${employerToken}`).send({ approved: true }).expect(403);
  assert.equal((await M.Vacancy.findById(unverified._id)).verified, false);
});

test('TC10 applying to an unverified vacancy creates no referral', async () => {
  const res = await request(app).post('/api/referrals').set('Authorization', `Bearer ${seekerToken}`).send({ vacancyId: String(unverified._id) });
  assert.equal(res.status, 400);
  assert.equal(await M.Referral.countDocuments({ vacancyId: unverified._id }), 0);
});

test('TC11 training filter by skill returns only free, active courses', async () => {
  const res = await request(app).get('/api/trainings?skill=React').expect(200);
  assert.deepEqual(res.body.map((t) => t.title), ['Free React']);
  assert.ok(res.body.every((t) => t.cost === 0));
});

test('TC12 employer status change updates history and notifies the seeker', async () => {
  const ref = await M.Referral.findOne({ vacancyId: vacancy._id });
  const res = await request(app).patch(`/api/referrals/${ref._id}/status`).set('Authorization', `Bearer ${employerToken}`).send({ status: 'Interview Scheduled' }).expect(200);
  assert.deepEqual(res.body.history.map((h) => h.status), ['Applied', 'Interview Scheduled']);
  const notes = await request(app).get('/api/notifications/me').set('Authorization', `Bearer ${seekerToken}`).expect(200);
  assert.ok(notes.body.some((n) => n.message.includes('Interview Scheduled')));
});

test('Admin verification makes a vacancy visible (UC11)', async () => {
  await request(app).patch(`/api/vacancies/${unverified._id}/verify`).set('Authorization', `Bearer ${adminToken}`).send({ approved: true }).expect(200);
  const res = await request(app).get('/api/vacancies').expect(200);
  assert.ok(res.body.some((v) => v.title === 'Hidden Job'));
});

test('NoSQL injection in login is neutralised', async () => {
  const res = await request(app).post('/api/auth/login').send({ email: { $gt: '' }, password: { $gt: '' } });
  assert.equal(res.status, 400);
});

test('Admin can deactivate a user, who can then no longer log in or use their token', async () => {
  const reg = await request(app).post('/api/auth/register').send({ name: 'Sneha Kulkarni', email: 'sneha@test.io', password: PW, role: 'student' }).expect(201);
  const id = reg.body.user.id;
  await request(app).patch(`/api/admin/users/${id}/status`).set('Authorization', `Bearer ${employerToken}`).send({ active: false }).expect(403);
  await request(app).patch(`/api/admin/users/${id}/status`).set('Authorization', `Bearer ${adminToken}`).send({ active: false }).expect(200);
  await request(app).get('/api/auth/me').set('Authorization', `Bearer ${reg.body.token}`).expect(403);
  await request(app).post('/api/auth/login').send({ email: 'sneha@test.io', password: PW }).expect(403);
  await request(app).patch(`/api/admin/users/${id}/status`).set('Authorization', `Bearer ${adminToken}`).send({ active: true }).expect(200);
  await request(app).post('/api/auth/login').send({ email: 'sneha@test.io', password: PW }).expect(200);
});

test('Admin analytics returns chart data and is admin-only', async () => {
  await request(app).get('/api/admin/analytics').set('Authorization', `Bearer ${employerToken}`).expect(403);
  const res = await request(app).get('/api/admin/analytics').set('Authorization', `Bearer ${adminToken}`).expect(200);
  assert.equal(res.body.referralsByStatus.length, 6);
  assert.equal(res.body.signupsByMonth.length, 6);
  assert.ok(Array.isArray(res.body.topDemandedSkills));
});

test('Resume upload validates PDF magic bytes and enforces authenticated retrieval', async () => {
  // Fake PDF without %PDF- magic bytes is rejected
  const fakePdf = Buffer.from('NOT-A-PDF-HEADER');
  await request(app)
    .post('/api/profile/me/resume')
    .set('Authorization', `Bearer ${seekerToken}`)
    .attach('resume', fakePdf, { filename: 'fake.pdf', contentType: 'application/pdf' })
    .expect(400);

  // Valid PDF uploads, saves resumeUrl, and streams only to authorized users
  const validPdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
  const up = await request(app)
    .post('/api/profile/me/resume')
    .set('Authorization', `Bearer ${seekerToken}`)
    .attach('resume', validPdf, { filename: 'resume.pdf', contentType: 'application/pdf' })
    .expect(200);
  assert.equal(up.body.resumeName, 'resume.pdf');
  assert.ok(up.body.resumeUrl);

  // Public unauthenticated static access is disabled
  await request(app).get(up.body.resumeUrl).expect(404);
  await request(app).get('/api/profile/me/resume').expect(401);

  // Authenticated student reads own resume
  const mine = await request(app)
    .get('/api/profile/me/resume')
    .set('Authorization', `Bearer ${seekerToken}`)
    .expect(200);
  assert.match(mine.headers['content-type'], /application\/pdf/);
  assert.equal(Buffer.compare(mine.body, validPdf), 0);

  // Owning employer reads applicant resume; seeker cannot use employer route
  const ref = await M.Referral.findOne({ vacancyId: vacancy._id });
  await request(app).get(`/api/referrals/${ref._id}/resume`).set('Authorization', `Bearer ${seekerToken}`).expect(403);
  const empRes = await request(app)
    .get(`/api/referrals/${ref._id}/resume`)
    .set('Authorization', `Bearer ${employerToken}`)
    .expect(200);
  assert.equal(Buffer.compare(empRes.body, validPdf), 0);

  // Clean up test resume file
  const { deleteResumeFile } = require('../src/services/resumeStorageService');
  await deleteResumeFile(up.body.resumeUrl);
});

test('Serverless adapter exports Express app cleanly', async () => {
  const serverlessApp = require('../api/index');
  assert.equal(typeof serverlessApp, 'function');
  const root = await request(serverlessApp).get('/').expect(200);
  assert.equal(root.body.status, 'ok');
  const health = await request(serverlessApp).get('/api/health').expect(200);
  assert.equal(health.body.status, 'ok');
});
