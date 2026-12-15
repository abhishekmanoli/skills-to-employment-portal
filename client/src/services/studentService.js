import { StorageService } from './storageService';
import { api, newId, sync } from './api';
import { KEYS } from './dataStore';
const EMPTY_PROFILE = {
  id: '',
  userId: '',
  fullName: '',
  email: '',
  phone: '',
  location: '',
  bio: '',
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  experience: [],
  profileCompletion: 0,
};
const cache = (p) => StorageService.set(KEYS.studentProfile, p);
export const studentService = {
  getProfile() {
    return { ...EMPTY_PROFILE, ...StorageService.get(KEYS.studentProfile, {}) };
  },
  calculateCompletion(profile) {
    let score = 0;
    if (profile.fullName && profile.email && profile.phone) score += 20;
    if (profile.bio && profile.bio.length > 20) score += 15;
    if (profile.education && profile.education.length > 0) score += 20;
    if (profile.skills && profile.skills.length >= 3) score += 20;
    if ((profile.projects && profile.projects.length > 0) || (profile.experience && profile.experience.length > 0))
      score += 15;
    if (profile.resumeName) score += 10;
    return Math.min(100, score);
  },
  /** PUT /api/profile/me — optimistic, then replaced by the server copy. */
  saveProfile(profile) {
    const updated = { ...profile, profileCompletion: this.calculateCompletion(profile) };
    cache(updated);
    sync(api('/profile/me', { method: 'PUT', body: updated }), cache);
    return updated;
  },
  updateProfile(partial) {
    return this.saveProfile({ ...this.getProfile(), ...partial });
  },
  addSkill(skill) {
    const profile = this.getProfile();
    const existingIndex = profile.skills.findIndex((s) => s.name.toLowerCase() === skill.name.toLowerCase());
    if (existingIndex >= 0) {
      profile.skills[existingIndex] = { ...profile.skills[existingIndex], ...skill };
    } else {
      profile.skills.push({ ...skill, id: newId() });
    }
    return this.saveProfile(profile);
  },
  removeSkill(skillId) {
    const profile = this.getProfile();
    profile.skills = profile.skills.filter((s) => s.id !== skillId);
    return this.saveProfile(profile);
  },
  addProject(project) {
    const profile = this.getProfile();
    profile.projects.push({ ...project, id: newId() });
    return this.saveProfile(profile);
  },
  deleteProject(projectId) {
    const profile = this.getProfile();
    profile.projects = profile.projects.filter((p) => p.id !== projectId);
    return this.saveProfile(profile);
  },
  updateEducation(education) {
    const profile = this.getProfile();
    profile.education = education.map((e) => ({ ...e, id: /^[a-f0-9]{24}$/.test(e.id) ? e.id : newId() }));
    return this.saveProfile(profile);
  },
  /** POST /api/profile/me/resume — PDF only, max 2 MB (FR2 / TC08). */
  async uploadResume(file) {
    if (file.type !== 'application/pdf' || file.size > 2 * 1024 * 1024) {
      throw new Error('Upload a PDF under 2 MB.');
    }
    const form = new FormData();
    form.append('resume', file);
    const updated = await api('/profile/me/resume', { method: 'POST', form });
    cache(updated);
    return updated;
  },
};
