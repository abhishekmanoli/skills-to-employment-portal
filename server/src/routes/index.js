/**
 * REST API — Section 6.6 of the report (plus learning-library & bootstrap endpoints).
 */
const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { requireAuth, optionalAuth, requireRole } = require('../middleware');
const auth = require('../controllers/authController');
const profile = require('../controllers/profileController');
const vacancy = require('../controllers/vacancyController');
const match = require('../controllers/matchController');
const referral = require('../controllers/referralController');
const training = require('../controllers/trainingController');
const learning = require('../controllers/learningController');
const misc = require('../controllers/miscController');

const r = express.Router();
const student = [requireAuth, requireRole('student')];
const employer = [requireAuth, requireRole('employer')];
const admin = [requireAuth, requireRole('admin')];

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false });

// Auth (FR1)
r.post('/auth/register', authLimiter, auth.register);
r.post('/auth/login', authLimiter, auth.login);
r.get('/auth/me', requireAuth, auth.me);
r.post('/auth/forgot-password', authLimiter, auth.forgotPassword);
r.post('/auth/reset-password', authLimiter, auth.resetPassword);
r.get('/bootstrap', requireAuth, misc.bootstrap);

// Skills profile (FR2)
r.get('/profile/me', student, profile.getMe);
r.put('/profile/me', student, profile.updateMe);
r.post('/profile/me/resume', student, profile.uploadResume);
r.get('/profile/me/resume', student, profile.getMyResume);
r.put('/profile/me/saved-jobs/:jobId', student, profile.toggleSavedJob);

// Free trainings (FR3)
r.get('/trainings', optionalAuth, training.list);
r.get('/trainings/enrollments/me', student, training.myEnrollments);
r.patch('/trainings/enrollments/:id', student, training.updateProgress);
r.get('/trainings/:id', optionalAuth, training.getOne);
r.post('/trainings', admin, training.create);
r.put('/trainings/:id', admin, training.update);
r.delete('/trainings/:id', admin, training.remove);
r.post('/trainings/:id/enroll', student, training.enroll);

// Vacancies (FR4)
r.get('/vacancies', optionalAuth, vacancy.list);
r.get('/vacancies/:id', optionalAuth, vacancy.getOne);
r.post('/vacancies', employer, vacancy.create);
r.put('/vacancies/:id', requireAuth, requireRole('employer', 'admin'), vacancy.update);
r.patch('/vacancies/:id/close', requireAuth, requireRole('employer', 'admin'), vacancy.close);
r.delete('/vacancies/:id', requireAuth, requireRole('employer', 'admin'), vacancy.remove);
r.patch('/vacancies/:id/verify', admin, vacancy.verify);

// Matching (FR5)
r.get('/match', student, match.getMatches);
r.get('/match/:vacancyId/learning', student, match.getLearningPlan);

// Referrals (FR6)
r.post('/referrals', student, referral.apply);
r.get('/referrals/me', student, referral.mine);
r.get('/referrals/:id/resume', requireAuth, requireRole('employer', 'admin'), referral.getApplicantResume);
r.patch('/referrals/:id/status', requireAuth, requireRole('employer', 'admin'), referral.updateStatus);
r.get('/employer/applicants', requireAuth, requireRole('employer', 'admin'), referral.applicants);

// Support services (FR7)
r.get('/services', optionalAuth, misc.listServices);
r.post('/services', admin, misc.createService);
r.put('/services/:id', admin, misc.updateService);
r.delete('/services/:id', admin, misc.deleteService);

// Notifications (FR8)
r.get('/notifications/me', requireAuth, misc.myNotifications);
r.patch('/notifications/read-all', requireAuth, misc.markAllRead);
r.patch('/notifications/:id/read', requireAuth, misc.markRead);

// Employer profile + Admin (FR9)
r.get('/employers/me', employer, misc.myEmployer);
r.put('/employers/me', employer, misc.updateMyEmployer);
r.get('/admin/employers', admin, misc.adminEmployers);
r.patch('/admin/employers/:id/verify', admin, misc.verifyEmployer);
r.get('/admin/users', admin, misc.adminUsers);
r.get('/admin/stats', admin, misc.adminStats);
r.get('/admin/analytics', admin, misc.adminAnalytics);
r.patch('/admin/users/:id/status', admin, misc.setUserActive);

// Assessments
r.get('/assessments', requireAuth, misc.listAssessments);
r.get('/assessments/results/me', student, misc.myResults);
r.post('/assessments/:id/submit', student, misc.submitAssessment);

// YouTube videos + Learning Library (topics checklist)
r.get('/videos', misc.searchVideos);
r.get('/learning/categories', learning.categories);
r.get('/learning/topics', learning.topics);
r.get('/learning/topics/:slug', optionalAuth, learning.topic);
r.put('/learning/topics/:slug', admin, learning.updateTopic);
r.post('/learning/categories/:slug/fetch-videos', admin, learning.fetchCategoryVideos);

module.exports = r;
