import { StorageService } from './storageService';
import { api, newId, sync } from './api';
import { KEYS } from './dataStore';
const setJobs = (jobs) => StorageService.set(KEYS.jobs, jobs);
const replaceJob = (job) => setJobs(jobService.getJobs().map((j) => (j.id === job.id ? job : j)));
/** Same normalisation idea as the server's matchService.normalizeSkill (keep in step). */
const norm = (s) =>
  String(s || '')
    .trim()
    .toLowerCase();
export const jobService = {
  getJobs() {
    return StorageService.get(KEYS.jobs, []);
  },
  getJobById(id) {
    return this.getJobs().find((j) => j.id === id);
  },
  /** POST /api/vacancies — new vacancies wait for admin verification (UC9). */
  createJob(jobData) {
    const newJob = {
      ...jobData,
      id: newId(),
      applicantsCount: 0,
      createdAt: new Date().toISOString(),
      verified: false,
      verificationStatus: 'pending',
    };
    setJobs([newJob, ...this.getJobs()]);
    sync(api('/vacancies', { body: newJob }), replaceJob);
    return newJob;
  },
  updateJob(id, partial) {
    const jobs = this.getJobs();
    const index = jobs.findIndex((j) => j.id === id);
    if (index === -1) return undefined;
    jobs[index] = { ...jobs[index], ...partial };
    setJobs(jobs);
    sync(api(`/vacancies/${id}`, { method: 'PUT', body: partial }), replaceJob);
    return jobs[index];
  },
  deleteJob(id) {
    setJobs(this.getJobs().filter((j) => j.id !== id));
    sync(api(`/vacancies/${id}`, { method: 'DELETE' }));
  },
  closeJob(id) {
    const job = this.getJobById(id);
    if (!job) return undefined;
    const updated = { ...job, status: 'closed' };
    replaceJob(updated);
    sync(api(`/vacancies/${id}/close`, { method: 'PATCH' }), replaceJob);
    return updated;
  },
  /** Admin: approve / reject a vacancy (PATCH /api/vacancies/:id/verify). */
  verifyJob(id, approved, reason) {
    const job = this.getJobById(id);
    if (job) replaceJob({ ...job, verified: approved, verificationStatus: approved ? 'approved' : 'rejected' });
    return sync(api(`/vacancies/${id}/verify`, { method: 'PATCH', body: { approved, reason } }), replaceJob);
  },
  incrementApplicantCount(id) {
    const job = this.getJobById(id);
    if (job) replaceJob({ ...job, applicantsCount: job.applicantsCount + 1 });
  },
  // Saved jobs (stored on the seeker's profile in MongoDB)
  getSavedJobIds() {
    return StorageService.get(KEYS.savedJobs, []);
  },
  toggleSaveJob(jobId) {
    const saved = this.getSavedJobIds();
    const isSaved = !saved.includes(jobId);
    StorageService.set(KEYS.savedJobs, isSaved ? [...saved, jobId] : saved.filter((id) => id !== jobId));
    sync(api(`/profile/me/saved-jobs/${jobId}`, { method: 'PUT' }), (r) =>
      StorageService.set(KEYS.savedJobs, r.savedJobIds)
    );
    return isSaved;
  },
  /**
   * FR5 match score = matched skills ÷ required skills × 100 (report §7).
   * Mirrors the server so lists can be ranked instantly; the server value is
   * the one stored on each referral.
   */
  calculateMatchScore(job, studentSkills) {
    if (!job.requiredSkills || job.requiredSkills.length === 0) return 0;
    const have = new Set(studentSkills.map((s) => norm(s.name)));
    const matched = job.requiredSkills.filter((r) => have.has(norm(r.name))).length;
    return Math.round((matched / job.requiredSkills.length) * 100);
  },
  missingSkills(job, studentSkills) {
    const have = new Set(studentSkills.map((s) => norm(s.name)));
    return job.requiredSkills.filter((r) => !have.has(norm(r.name))).map((r) => r.name);
  },
};
