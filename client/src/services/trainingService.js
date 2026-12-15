import { StorageService } from './storageService';
import { api, sync } from './api';
import { KEYS } from './dataStore';
const firstWord = (s) =>
  s
    .toLowerCase()
    .split(/[\s&/.()-]+/)
    .filter((w) => w.length > 1)[0] || s.toLowerCase();
export const trainingService = {
  getTrainings() {
    return StorageService.get(KEYS.trainings, []);
  },
  /** Free trainings whose skill tags cover any of the given skills (FR5 "suggest training"). */
  forSkills(skills) {
    const keys = skills.map(firstWord);
    return this.getTrainings().filter((t) =>
      t.skillTags.some((tag) => keys.some((k) => tag.toLowerCase().includes(k)))
    );
  },
  /** GET /api/trainings/:id — includes YouTube videos stored in MongoDB. */
  getTraining(id) {
    return api(`/trainings/${id}`);
  },
  getEnrollments() {
    return StorageService.get(KEYS.enrollments, []);
  },
  getEnrollment(trainingId) {
    return this.getEnrollments().find((e) => e.trainingId === trainingId);
  },
  /** POST /api/trainings/:id/enroll (UC4) */
  async enroll(trainingId) {
    const res = await api(`/trainings/${trainingId}/enroll`, { method: 'POST' });
    if (!res.alreadyEnrolled) StorageService.set(KEYS.enrollments, [res.enrollment, ...this.getEnrollments()]);
    return res;
  },
  /** Marks a video as watched; the server recomputes progress %. */
  markVideoWatched(enrollmentId, videoId) {
    return sync(
      api(`/trainings/enrollments/${enrollmentId}`, { method: 'PATCH', body: { completedVideoId: videoId } }),
      (e) =>
        StorageService.set(
          KEYS.enrollments,
          this.getEnrollments().map((x) => (x.id === e.id ? e : x))
        )
    );
  },
  /** GET /api/videos?topic= — related YouTube videos (cached in MongoDB). */
  async videosFor(topic, max = 4) {
    const r = await api(`/videos?topic=${encodeURIComponent(topic)}&max=${max}`);
    return r.videos;
  },
};
