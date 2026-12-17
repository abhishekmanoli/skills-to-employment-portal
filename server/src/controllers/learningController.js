/**
 * Learning Library — the youth-employability topic map with embedded YouTube videos.
 *
 * Videos are dynamic: the first time a topic is opened (or when the prefetch
 * script runs) we search YouTube, then STORE the video ids / watch links /
 * embed links in MongoDB on the topic document. Later visits read from Mongo.
 */
const { LearningTopic } = require('../models');
const { HttpError, asyncHandler, clean, escapeRegex } = require('../utils/http');
const { getVideosForTopic } = require('../services/youtubeService');

const VIDEOS_PER_TOPIC = 3;
const STALE_MS = 30 * 24 * 60 * 60 * 1000; // refresh links after 30 days

/** Search YouTube for a topic and persist the results on the topic document. */
async function fetchAndStoreVideos(topic, { force = false } = {}) {
  const fresh = topic.videos?.length && topic.videosFetchedAt && Date.now() - topic.videosFetchedAt < STALE_MS;
  if (fresh && !force) return topic;
  try {
    const videos = await getVideosForTopic(topic.searchQuery || topic.title, {
      max: VIDEOS_PER_TOPIC,
      suffix: '',
      force,
    });
    if (videos.length) {
      topic.videos = videos;
      topic.videosFetchedAt = new Date();
      topic.fetchError = undefined;
    } else {
      topic.fetchError = 'No videos found';
    }
  } catch (e) {
    topic.fetchError = e.message;
  }
  // Atomic update (no document-version check) — safe when several requests or
  // the prefetch script touch the same topic at the same time.
  const update = topic.fetchError
    ? { $set: { fetchError: topic.fetchError } }
    : { $set: { videos: topic.videos, videosFetchedAt: topic.videosFetchedAt }, $unset: { fetchError: 1 } };
  await LearningTopic.updateOne({ _id: topic._id }, update);
  return topic;
}

/** GET /api/learning/categories — category list with topic + video counts */
const categories = asyncHandler(async (_req, res) => {
  const rows = await LearningTopic.aggregate([
    {
      $group: {
        _id: '$categorySlug',
        category: { $first: '$category' },
        order: { $first: '$categoryOrder' },
        note: { $first: '$categoryNote' },
        topicCount: { $sum: 1 },
        topicsWithVideos: { $sum: { $cond: [{ $gt: [{ $size: { $ifNull: ['$videos', []] } }, 0] }, 1, 0] } },
      },
    },
    { $sort: { order: 1 } },
  ]);
  res.json(rows.map(({ _id, ...r }) => ({ slug: _id, ...r })));
});

/** GET /api/learning/topics?category=<slug>&q=<search> */
const topics = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.category) filter.categorySlug = String(req.query.category);
  if (req.query.q) filter.title = new RegExp(escapeRegex(String(req.query.q).slice(0, 80)), 'i');
  const rows = await LearningTopic.find(filter).sort({ categoryOrder: 1, order: 1 }).limit(500);
  res.json(rows);
});

/**
 * GET /api/learning/topics/:slug — one topic; fetches + stores videos on first view.
 * ?refresh=1 (admin) forces a new YouTube search.
 */
const topic = asyncHandler(async (req, res) => {
  const t = await LearningTopic.findOne({ slug: String(req.params.slug) });
  if (!t) throw new HttpError(404, 'Topic not found.');
  const force = req.query.refresh === '1' && req.user?.role === 'admin';
  await fetchAndStoreVideos(t, { force });
  res.json(t);
});

/** PUT /api/learning/topics/:slug (admin) — edit search query or pin specific YouTube links */
const updateTopic = asyncHandler(async (req, res) => {
  const t = await LearningTopic.findOne({ slug: String(req.params.slug) });
  if (!t) throw new HttpError(404, 'Topic not found.');
  if (req.body.searchQuery !== undefined) t.searchQuery = clean(req.body.searchQuery, 150);
  if (Array.isArray(req.body.videoUrls)) {
    // Admin pins exact videos: accepts watch / share / embed URLs or bare ids.
    const { toVideo } = require('../services/youtubeService');
    const ids = req.body.videoUrls
      .map((u) => String(u).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)?([A-Za-z0-9_-]{11})(?:[?&#]|$)/)?.[1])
      .filter(Boolean);
    t.videos = ids.map((videoId) => toVideo({ videoId, title: t.title, channel: '' }));
    t.videosFetchedAt = new Date();
  } else if (req.body.searchQuery !== undefined) {
    await fetchAndStoreVideos(t, { force: true });
  }
  await t.save();
  res.json(t);
});

/**
 * POST /api/learning/categories/:slug/fetch-videos (admin)
 * Starts fetching videos for topics in the category that have none yet.
 * Uses Vercel `waitUntil` and bounded batch sizing in serverless environments
 * so execution completes cleanly within serverless limits.
 */
const running = new Set();
const fetchCategoryVideos = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug);
  const isServerless = Boolean(process.env.VERCEL);
  const maxBatch = isServerless ? Math.min(Math.max(Number(req.query.limit) || 5, 1), 10) : 500;
  const pending = await LearningTopic.find({ categorySlug: slug, 'videos.0': { $exists: false } }).limit(maxBatch);

  if (pending.length && (isServerless || !running.has(slug))) {
    if (!isServerless) running.add(slug);
    const work = (async () => {
      for (const t of pending) {
        await fetchAndStoreVideos(t, { force: true });
        await new Promise((r) => setTimeout(r, isServerless ? 250 : 900));
      }
    })().finally(() => {
      if (!isServerless) running.delete(slug);
    });

    if (isServerless) {
      try {
        const { waitUntil } = require('@vercel/functions');
        waitUntil(work);
      } catch {
        await work;
      }
    }
  }

  res.status(202).json({ queued: pending.length, running: !isServerless && running.has(slug) });
});

module.exports = { categories, topics, topic, updateTopic, fetchAndStoreVideos, fetchCategoryVideos };
