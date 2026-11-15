import { Job, StudentSkill } from '../types';
import { INITIAL_JOBS } from '../data/mockData';
import { StorageService } from './storageService';

const JOBS_KEY = 'jobs';
const SAVED_JOBS_KEY = 'saved_jobs';

export const jobService = {
  getJobs(): Job[] {
    return StorageService.get<Job[]>(JOBS_KEY, INITIAL_JOBS);
  },

  getJobById(id: string): Job | undefined {
    return this.getJobs().find((j) => j.id === id);
  },

  createJob(jobData: Omit<Job, 'id' | 'applicantsCount' | 'createdAt'>): Job {
    const jobs = this.getJobs();
    const newJob: Job = {
      ...jobData,
      id: `job_${Date.now()}`,
      applicantsCount: 0,
      createdAt: new Date().toISOString(),
    };
    const updated = [newJob, ...jobs];
    StorageService.set(JOBS_KEY, updated);
    return newJob;
  },

  updateJob(id: string, partial: Partial<Job>): Job | undefined {
    const jobs = this.getJobs();
    const index = jobs.findIndex((j) => j.id === id);
    if (index === -1) return undefined;
    jobs[index] = { ...jobs[index], ...partial };
    StorageService.set(JOBS_KEY, jobs);
    return jobs[index];
  },

  deleteJob(id: string): void {
    const jobs = this.getJobs().filter((j) => j.id !== id);
    StorageService.set(JOBS_KEY, jobs);
  },

  closeJob(id: string): Job | undefined {
    return this.updateJob(id, { status: 'closed' });
  },

  incrementApplicantCount(id: string): void {
    const job = this.getJobById(id);
    if (job) {
      this.updateJob(id, { applicantsCount: job.applicantsCount + 1 });
    }
  },

  // Saved Jobs Bookmarking
  getSavedJobIds(): string[] {
    return StorageService.get<string[]>(SAVED_JOBS_KEY, ['job_1']);
  },

  toggleSaveJob(jobId: string): boolean {
    const saved = this.getSavedJobIds();
    let updated: string[];
    let isSaved: boolean;
    if (saved.includes(jobId)) {
      updated = saved.filter((id) => id !== jobId);
      isSaved = false;
    } else {
      updated = [...saved, jobId];
      isSaved = true;
    }
    StorageService.set(SAVED_JOBS_KEY, updated);
    return isSaved;
  },

  // Rule-based match score calculation comparing required skills vs. student skills
  calculateMatchScore(job: Job, studentSkills: StudentSkill[]): number {
    if (!job.requiredSkills || job.requiredSkills.length === 0) return 80;

    let totalPoints = 0;
    const maxPoints = job.requiredSkills.length * 100;

    job.requiredSkills.forEach((req) => {
      const matched = studentSkills.find(
        (s) => s.name.toLowerCase() === req.name.toLowerCase()
      );
      if (matched) {
        // Ratio of student proficiency to required proficiency
        const ratio = Math.min(1.0, matched.proficiency / req.minimumProficiency);
        totalPoints += Math.round(ratio * 100);
      } else {
        totalPoints += 15; // Baseline points for adjacent STEM knowledge
      }
    });

    return Math.min(100, Math.round((totalPoints / maxPoints) * 100));
  },
};

