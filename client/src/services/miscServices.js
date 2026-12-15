import { StorageService } from './storageService';
import { api, sync } from './api';
import { KEYS } from './dataStore';
/** In-app notifications (FR8) */
export const notificationService = {
  getAll() {
    return StorageService.get(KEYS.notifications, []);
  },
  unreadCount() {
    return this.getAll().filter((n) => !n.read).length;
  },
  async refresh() {
    const rows = await api('/notifications/me');
    StorageService.set(KEYS.notifications, rows);
    return rows;
  },
  markRead(id) {
    StorageService.set(
      KEYS.notifications,
      this.getAll().map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    return sync(api(`/notifications/${id}/read`, { method: 'PATCH' }));
  },
  markAllRead() {
    StorageService.set(
      KEYS.notifications,
      this.getAll().map((n) => ({ ...n, read: true }))
    );
    return sync(api('/notifications/read-all', { method: 'PATCH' }));
  },
};
/** Local support services (FR7) */
export const supportService = {
  list(params = {}) {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => v !== undefined && v !== '' && q.set(k, String(v)));
    return api(`/services?${q}`);
  },
};
/** Learning Library — topic map with YouTube videos stored in MongoDB */
export const learningService = {
  categories: () => api('/learning/categories'),
  topics: (params) => {
    const q = new URLSearchParams();
    if (params.category) q.set('category', params.category);
    if (params.q) q.set('q', params.q);
    return api(`/learning/topics?${q}`);
  },
  /** Fetches (and the server stores) YouTube videos on first open. */
  topic: (slug, refresh = false) => api(`/learning/topics/${slug}${refresh ? '?refresh=1' : ''}`),
  pinVideos: (slug, videoUrls) => api(`/learning/topics/${slug}`, { method: 'PUT', body: { videoUrls } }),
};
/** Admin stats (FR9) */
export const adminService = {
  stats: () => api('/admin/stats'),
};
