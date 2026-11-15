import { INITIAL_APPLICATIONS } from '../data/mockData';
import { StorageService } from './storageService';
import { jobService } from './jobService';
const APPLICATIONS_KEY = 'applications';
export const applicationService = {
    getApplications() {
        return StorageService.get(APPLICATIONS_KEY, INITIAL_APPLICATIONS);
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
    applyToJob(job, student) {
        if (this.hasStudentApplied(job.id, student.id)) {
            return { success: false, message: 'You have already submitted an application for this vacancy.' };
        }
        const matchScore = jobService.calculateMatchScore(job, student.skills);
        const newApp = {
            id: `app_${Date.now()}`,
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
            matchScore,
            status: 'Applied',
            appliedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        const apps = this.getApplications();
        const updated = [newApp, ...apps];
        StorageService.set(APPLICATIONS_KEY, updated);
        // Increment applicants counter on the job
        jobService.incrementApplicantCount(job.id);
        return {
            success: true,
            message: 'Application submitted successfully! Track updates in My Applications.',
            application: newApp,
        };
    },
    updateApplicationStatus(applicationId, newStatus, notes) {
        const apps = this.getApplications();
        const index = apps.findIndex((a) => a.id === applicationId);
        if (index === -1)
            return undefined;
        apps[index] = {
            ...apps[index],
            status: newStatus,
            updatedAt: new Date().toISOString(),
            notes: notes !== undefined ? notes : apps[index].notes,
        };
        StorageService.set(APPLICATIONS_KEY, apps);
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
