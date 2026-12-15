import { StorageService } from './storageService';
import { api, sync } from './api';
import { KEYS } from './dataStore';
const EMPTY = {
  id: '',
  userId: '',
  companyName: '',
  industry: '',
  location: '',
  website: '',
  description: '',
  size: '',
  verified: false,
  foundedYear: '',
};
const cache = (p) => StorageService.set(KEYS.employerProfile, p);
const replaceInList = (e) =>
  StorageService.set(
    KEYS.employers,
    employerService.getAll().map((x) => (x.id === e.id ? e : x))
  );
export const employerService = {
  getProfile() {
    return { ...EMPTY, ...StorageService.get(KEYS.employerProfile, {}) };
  },
  /** PUT /api/employers/me — `verified` is ignored by the server (admins verify). */
  updateProfile(partial) {
    const updated = { ...this.getProfile(), ...partial };
    cache(updated);
    const { verified: _verified, ...body } = partial;
    sync(api('/employers/me', { method: 'PUT', body }), cache);
    return updated;
  },
  /** Admin: all employer / NGO organisations */
  getAll() {
    return StorageService.get(KEYS.employers, []);
  },
  /** Admin: PATCH /api/admin/employers/:id/verify */
  verify(id, approved, reason) {
    const e = this.getAll().find((x) => x.id === id);
    if (!e) return undefined;
    const updated = { ...e, verified: approved };
    replaceInList(updated);
    sync(api(`/admin/employers/${id}/verify`, { method: 'PATCH', body: { approved, reason } }), replaceInList);
    return updated;
  },
  getStats() {
    const profile = this.getProfile();
    return { companyName: profile.companyName, verified: profile.verified, size: profile.size };
  },
};
