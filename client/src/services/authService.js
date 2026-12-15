import { StorageService } from './storageService';
import { api, tokenStore } from './api';
import { hydrate, clearCache, KEYS } from './dataStore';
/** Seeded demo accounts (server/src/seed/data/seedData.js) */
export const DEMO_PASSWORD = 'SkillBridge2026!';
export const DEMO_ACCOUNTS = {
  student: 'aarav.sharma@example.com',
  employer: 'ananya.iyer@kaveritech.example',
  admin: 'admin@skillbridge.example',
};
export const authService = {
  getUsers() {
    return StorageService.get(KEYS.users, []);
  },
  getCurrentUser() {
    if (!tokenStore.get()) return null;
    return StorageService.get(KEYS.user, null);
  },
  hasSession() {
    return !!tokenStore.get();
  },
  /** Re-load all server data for the current session. */
  async restoreSession() {
    if (!tokenStore.get()) return null;
    const data = await hydrate();
    return data.user;
  },
  async login(credentials) {
    const { token } = await api('/auth/login', {
      body: { email: credentials.email, password: credentials.password || '' },
    });
    tokenStore.set(token);
    const data = await hydrate();
    return data.user;
  },
  async register(data) {
    const { token } = await api('/auth/register', { body: data });
    tokenStore.set(token);
    const boot = await hydrate();
    return boot.user;
  },
  async logout() {
    tokenStore.set(null);
    clearCache();
  },
  async forgotPassword(email) {
    await api('/auth/forgot-password', { body: { email } });
    return true;
  },
  async resetPassword(token, password) {
    await api('/auth/reset-password', { body: { token, password } });
  },
  /** Demo helper: signs in as the seeded account for a role. */
  async switchDemoRole(role) {
    return this.login({ email: DEMO_ACCOUNTS[role], password: DEMO_PASSWORD });
  },
};
