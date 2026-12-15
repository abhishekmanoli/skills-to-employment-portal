import { INITIAL_EMPLOYER_PROFILE } from '../data/mockData';
import { StorageService } from './storageService';
const EMPLOYER_PROFILE_KEY = 'employer_profile';
export const employerService = {
    getProfile() {
        return StorageService.get(EMPLOYER_PROFILE_KEY, INITIAL_EMPLOYER_PROFILE);
    },
    updateProfile(partial) {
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
