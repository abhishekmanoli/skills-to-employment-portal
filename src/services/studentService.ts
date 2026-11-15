import { StudentProfile, StudentSkill, ProjectItem, EducationItem } from '../types';
import { INITIAL_STUDENT_PROFILE } from '../data/mockData';
import { StorageService } from './storageService';

const STUDENT_PROFILE_KEY = 'student_profile';

export const studentService = {
  getProfile(): StudentProfile {
    return StorageService.get<StudentProfile>(STUDENT_PROFILE_KEY, INITIAL_STUDENT_PROFILE);
  },

  calculateCompletion(profile: StudentProfile): number {
    let score = 0;
    if (profile.fullName && profile.email && profile.phone) score += 20;
    if (profile.bio && profile.bio.length > 20) score += 15;
    if (profile.education && profile.education.length > 0) score += 20;
    if (profile.skills && profile.skills.length >= 3) score += 20;
    if (profile.projects && profile.projects.length > 0) score += 15;
    if (profile.resumeName) score += 10;
    return Math.min(100, score);
  },

  saveProfile(profile: StudentProfile): StudentProfile {
    profile.profileCompletion = this.calculateCompletion(profile);
    StorageService.set(STUDENT_PROFILE_KEY, profile);
    return profile;
  },

  updateProfile(partial: Partial<StudentProfile>): StudentProfile {
    const current = this.getProfile();
    const updated = { ...current, ...partial };
    return this.saveProfile(updated);
  },

  addSkill(skill: Omit<StudentSkill, 'id'>): StudentProfile {
    const profile = this.getProfile();
    const newSkill: StudentSkill = {
      ...skill,
      id: `sk_${Date.now()}`,
    };
    // If skill already exists, update proficiency
    const existingIndex = profile.skills.findIndex(
      (s) => s.name.toLowerCase() === skill.name.toLowerCase()
    );
    if (existingIndex >= 0) {
      profile.skills[existingIndex] = { ...profile.skills[existingIndex], ...skill };
    } else {
      profile.skills.push(newSkill);
    }
    return this.saveProfile(profile);
  },

  removeSkill(skillId: string): StudentProfile {
    const profile = this.getProfile();
    profile.skills = profile.skills.filter((s) => s.id !== skillId);
    return this.saveProfile(profile);
  },

  addProject(project: Omit<ProjectItem, 'id'>): StudentProfile {
    const profile = this.getProfile();
    const newProj: ProjectItem = {
      ...project,
      id: `proj_${Date.now()}`,
    };
    profile.projects.push(newProj);
    return this.saveProfile(profile);
  },

  deleteProject(projectId: string): StudentProfile {
    const profile = this.getProfile();
    profile.projects = profile.projects.filter((p) => p.id !== projectId);
    return this.saveProfile(profile);
  },

  updateEducation(education: EducationItem[]): StudentProfile {
    const profile = this.getProfile();
    profile.education = education;
    return this.saveProfile(profile);
  },
};

