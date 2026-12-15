/**
 * Local cache of the server state.
 *
 * The existing pages read data synchronously (e.g. `jobService.getJobs()`), so
 * after login we load everything the user's role needs from GET /api/bootstrap
 * into this cache. Reads stay synchronous; writes update the cache optimistically
 * AND are sent to the Express API (see `sync()` in api.ts).
 */
import { api } from './api';
import { StorageService } from './storageService';
export const KEYS = {
  user: 'current_user',
  users: 'users',
  studentProfile: 'student_profile',
  employerProfile: 'employer_profile',
  employers: 'employers',
  jobs: 'jobs',
  savedJobs: 'saved_jobs',
  applications: 'applications',
  assessments: 'assessments',
  results: 'assessment_results',
  trainings: 'trainings',
  enrollments: 'enrollments',
  services: 'services',
  notifications: 'notifications',
};
export async function hydrate() {
  const data = await api('/bootstrap');
  StorageService.clearAll();
  StorageService.set(KEYS.user, data.user);
  const map = [
    ['users', 'users'],
    ['studentProfile', 'studentProfile'],
    ['employerProfile', 'employerProfile'],
    ['employers', 'employers'],
    ['jobs', 'jobs'],
    ['savedJobs', 'savedJobIds'],
    ['applications', 'applications'],
    ['assessments', 'assessments'],
    ['results', 'assessmentResults'],
    ['trainings', 'trainings'],
    ['enrollments', 'enrollments'],
    ['services', 'services'],
    ['notifications', 'notifications'],
  ];
  for (const [key, field] of map) if (data[field] !== undefined) StorageService.set(KEYS[key], data[field]);
  window.dispatchEvent(new CustomEvent('skillbridge:data-changed'));
  return data;
}
export function clearCache() {
  StorageService.clearAll();
}
