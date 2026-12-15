/**
 * Admin API (FR9 / UC11 / UC12). Admin pages always read fresh data from the
 * server instead of the local cache, so moderators never act on stale records.
 */
import { api } from './api';

const qs = (params = {}) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => v !== undefined && v !== '' && v !== null && q.set(k, String(v)));
  const s = q.toString();
  return s ? `?${s}` : '';
};

/** Tell the admin sidebar to refresh its pending-count badges after a verification. */
const changed = (promise) =>
  promise.then((r) => {
    window.dispatchEvent(new Event('skillbridge:admin-changed'));
    return r;
  });

export const adminApi = {
  stats: () => api('/admin/stats'),
  analytics: () => api('/admin/analytics'),

  // Vacancies
  vacancies: (params) => api(`/vacancies${qs(params)}`),
  verifyVacancy: (id, approved, reason) => changed(api(`/vacancies/${id}/verify`, { method: 'PATCH', body: { approved, reason } })),
  closeVacancy: (id) => api(`/vacancies/${id}/close`, { method: 'PATCH' }),
  deleteVacancy: (id) => api(`/vacancies/${id}`, { method: 'DELETE' }),

  // Employers / NGOs
  employers: () => api('/admin/employers'),
  verifyEmployer: (id, approved, reason) => changed(api(`/admin/employers/${id}/verify`, { method: 'PATCH', body: { approved, reason } })),

  // Users
  users: () => api('/admin/users'),
  setUserActive: (id, active) => api(`/admin/users/${id}/status`, { method: 'PATCH', body: { active } }),

  // Referrals
  referrals: (params) => api(`/employer/applicants${qs(params)}`),
  setReferralStatus: (id, status, notes) => api(`/referrals/${id}/status`, { method: 'PATCH', body: { status, notes } }),

  // Trainings
  trainings: () => api('/trainings?all=1'),
  createTraining: (body) => api('/trainings', { body }),
  updateTraining: (id, body) => api(`/trainings/${id}`, { method: 'PUT', body }),
  deactivateTraining: (id) => api(`/trainings/${id}`, { method: 'DELETE' }),

  // Support services
  services: () => api('/services?all=1'),
  createService: (body) => api('/services', { body }),
  updateService: (id, body) => api(`/services/${id}`, { method: 'PUT', body }),
  deactivateService: (id) => api(`/services/${id}`, { method: 'DELETE' }),

  // Learning library
  learningCategories: () => api('/learning/categories'),
  learningTopics: (category) => api(`/learning/topics${qs({ category })}`),
  refreshTopic: (slug) => api(`/learning/topics/${slug}?refresh=1`),
  updateTopic: (slug, body) => api(`/learning/topics/${slug}`, { method: 'PUT', body }),
  fetchCategoryVideos: (slug) => api(`/learning/categories/${slug}/fetch-videos`, { method: 'POST' }),
};

export const REFERRAL_STATUSES = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
