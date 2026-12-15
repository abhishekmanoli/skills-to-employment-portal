/**
 * Prefetch YouTube videos for every learning topic and training, and STORE the
 * links (videoId / watch url / embed url) in MongoDB.
 *
 *   npm run videos            → only topics/trainings that have no videos yet
 *   npm run videos -- --force → refresh everything
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const { connectDB, mongoose } = require('../config/db');
const { LearningTopic, Training } = require('../models');
const { fetchAndStoreVideos } = require('../controllers/learningController');
const { getVideosForTopic } = require('../services/youtubeService');

const CONCURRENCY = 2;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pool(items, worker) {
  let i = 0;
  let done = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (i < items.length) {
        const item = items[i++];
        await worker(item).catch((e) => console.warn('[videos] skipped one item:', e.message));
        done += 1;
        if (done % 20 === 0 || done === items.length) console.log(`[videos] ${done}/${items.length}`);
        await sleep(900); // be polite to YouTube (bursts get throttled)
      }
    })
  );
}

async function run({ force = process.argv.includes('--force') } = {}) {
  const topicFilter = force ? {} : { 'videos.0': { $exists: false } }; // includes earlier failures
  const topics = await LearningTopic.find(topicFilter).sort({ categoryOrder: 1, order: 1 });
  console.log(`[videos] fetching for ${topics.length} learning topics…`);
  await pool(topics, (t) => fetchAndStoreVideos(t, { force: true }));

  const trainings = await Training.find(force ? {} : { 'videos.0': { $exists: false } });
  console.log(`[videos] fetching for ${trainings.length} trainings…`);
  await pool(trainings, async (t) => {
    const videos = await getVideosForTopic(t.videoTopic || t.skillTags[0] || t.title, { max: 6, force }).catch(() => []);
    if (videos.length) {
      t.videos = videos;
      t.videosFetchedAt = new Date();
      await t.save();
    }
  });

  const [withVideos, total] = await Promise.all([LearningTopic.countDocuments({ 'videos.0': { $exists: true } }), LearningTopic.countDocuments()]);
  console.log(`[videos] done — ${withVideos}/${total} topics have stored videos`);
}

module.exports = { run };

if (require.main === module) {
  connectDB()
    .then(() => run())
    .catch((e) => { console.error(e); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
}
