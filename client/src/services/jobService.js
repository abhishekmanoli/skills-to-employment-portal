import { INITIAL_JOBS } from '../data/mockData';
import { StorageService } from './storageService';
const JOBS_KEY = 'jobs';
const SAVED_JOBS_KEY = 'saved_jobs';
export const jobService = {
    getJobs() {
        return StorageService.get(JOBS_KEY, INITIAL_JOBS);
    },
    getJobById(id) {
        return this.getJobs().find((j) => j.id === id);
    },
    createJob(jobData) {
        const jobs = this.getJobs();
        const newJob = {
            ...jobData,
            id: `job_${Date.now()}`,
            applicantsCount: 0,
            createdAt: new Date().toISOString(),
        };
        const updated = [newJob, ...jobs];
        StorageService.set(JOBS_KEY, updated);
        return newJob;
    },
    updateJob(id, partial) {
        const jobs = this.getJobs();
        const index = jobs.findIndex((j) => j.id === id);
        if (index === -1)
            return undefined;
        jobs[index] = { ...jobs[index], ...partial };
        StorageService.set(JOBS_KEY, jobs);
        return jobs[index];
    },
    deleteJob(id) {
        const jobs = this.getJobs().filter((j) => j.id !== id);
        StorageService.set(JOBS_KEY, jobs);
    },
    closeJob(id) {
        return this.updateJob(id, { status: 'closed' });
    },
    incrementApplicantCount(id) {
        const job = this.getJobById(id);
        if (job) {
            this.updateJob(id, { applicantsCount: job.applicantsCount + 1 });
        }
    },
    // Saved Jobs Bookmarking
    getSavedJobIds() {
        return StorageService.get(SAVED_JOBS_KEY, ['job_1']);
    },
    toggleSaveJob(jobId) {
        const saved = this.getSavedJobIds();
        let updated;
        let isSaved;
        if (saved.includes(jobId)) {
            updated = saved.filter((id) => id !== jobId);
            isSaved = false;
        }
        else {
            updated = [...saved, jobId];
            isSaved = true;
        }
        StorageService.set(SAVED_JOBS_KEY, updated);
        return isSaved;
    },
    // Rule-based match score calculation comparing required skills vs. student skills
    calculateMatchScore(job, studentSkills) {
        if (!job.requiredSkills || job.requiredSkills.length === 0)
            return 80;
        let totalPoints = 0;
        const maxPoints = job.requiredSkills.length * 100;
        job.requiredSkills.forEach((req) => {
            const matched = studentSkills.find((s) => s.name.toLowerCase() === req.name.toLowerCase());
            if (matched) {
                // Ratio of student proficiency to required proficiency
                const ratio = Math.min(1.0, matched.proficiency / req.minimumProficiency);
                totalPoints += Math.round(ratio * 100);
            }
            else {
                totalPoints += 15; // Baseline points for adjacent STEM knowledge
            }
        });
        return Math.min(100, Math.round((totalPoints / maxPoints) * 100));
    },
};
