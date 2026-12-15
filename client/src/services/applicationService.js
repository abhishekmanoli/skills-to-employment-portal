import { StorageService } from './storageService';
import { jobService } from './jobService';
import { api, newId, sync } from './api';
import { KEYS } from './dataStore';
const setApps = (apps) => StorageService.set(KEYS.applications, apps);
const replaceApp = (app) => setApps(applicationService.getApplications().map((a) => (a.id === app.id ? app : a)));
export const applicationService = {
  getApplications() {
    return StorageService.get(KEYS.applications, []);
  },
  getApplicationsByStudent(studentId) {
    return this.getApplications().filter((a) => a.studentId === studentId);
  },
  getApplicationsByJob(jobId) {
    return this.getApplications().filter((a) => a.jobId === jobId);
  },
  hasStudentApplied(jobId, studentId) {
    return this.getApplications().some((a) => a.jobId === jobId && a.studentId === studentId);
  },
  /** POST /api/referrals — creates a tracked referral (FR6 / UC6). */
  applyToJob(job, student) {
    if (this.hasStudentApplied(job.id, student.id)) {
      return { success: false, message: 'You have already applied to this job' };
    }
    const now = new Date().toISOString();
    const newApp = {
      id: newId(),
      jobId: job.id,
      jobTitle: job.title,
      companyName: job.companyName,
      companyLogo: job.companyLogo,
      jobLocation: job.location,
      jobType: job.type,
      studentId: student.id,
      studentName: student.fullName,
      studentEmail: student.email,
      studentAvatar: student.avatar,
      matchScore: jobService.calculateMatchScore(job, student.skills),
      missingSkills: jobService.missingSkills(job, student.skills),
      status: 'Applied',
      appliedAt: now,
      updatedAt: now,
      history: [{ status: 'Applied', at: now }],
    };
    setApps([newApp, ...this.getApplications()]);
    jobService.incrementApplicantCount(job.id);
    sync(api('/referrals', { body: { id: newApp.id, vacancyId: job.id } }), replaceApp);
    return {
      success: true,
      message: 'Application submitted! Track its status in My Applications.',
      application: newApp,
    };
  },
  /** PATCH /api/referrals/:id/status — employer updates; seeker is notified (UC10). */
  updateApplicationStatus(applicationId, newStatus, notes) {
    const apps = this.getApplications();
    const index = apps.findIndex((a) => a.id === applicationId);
    if (index === -1) return undefined;
    const now = new Date().toISOString();
    const prev = apps[index];
    apps[index] = {
      ...prev,
      status: newStatus,
      updatedAt: now,
      notes: notes !== undefined ? notes : prev.notes,
      history:
        prev.status !== newStatus
          ? [...(prev.history || []), { status: newStatus, at: now, note: notes }]
          : prev.history,
    };
    setApps(apps);
    sync(
      api(`/referrals/${applicationId}/status`, { method: 'PATCH', body: { status: newStatus, notes } }),
      replaceApp
    );
    return apps[index];
  },
  getStats() {
    const apps = this.getApplications();
    return {
      total: apps.length,
      shortlisted: apps.filter((a) => a.status === 'Shortlisted').length,
      underReview: apps.filter((a) => a.status === 'Under Review').length,
      interviewScheduled: apps.filter((a) => a.status === 'Interview Scheduled').length,
      selected: apps.filter((a) => a.status === 'Selected').length,
      rejected: apps.filter((a) => a.status === 'Rejected').length,
    };
  },
};
