import { EmployerProfile } from '../types';
import { INITIAL_EMPLOYER_PROFILE } from '../data/mockData';
import { StorageService } from './storageService';

const EMPLOYER_PROFILE_KEY = 'employer_profile';

export const employerService = {
  getProfile(): EmployerProfile {
    return StorageService.get<EmployerProfile>(EMPLOYER_PROFILE_KEY, INITIAL_EMPLOYER_PROFILE);
  },

  updateProfile(partial: Partial<EmployerProfile>): EmployerProfile {
    const current = this.getProfile();
    const updated = { ...current, ...partial };
    StorageService.set(EMPLOYER_PROFILE_KEY, updated);
    return updated;
  },

  getStats() {
    const profile = this.getProfile();
    return {
      companyName: profile.companyName,
      verified: profile.verified,
      size: profile.size,
    };
  },
};

