/**
 * Fetches YouTube learning videos for a topic (e.g. "Docker tutorial for beginners").
 *
 * Strategy:
 *   1. MongoDB cache (videocaches collection, 7-day TTL) — avoids repeated network calls.
 *   2. YouTube Data API v3, when YOUTUBE_API_KEY is configured (official, recommended).
 *   3. Fallback: parse the public search results page (no key needed — good for demos).
 */
const { VideoCache } = require('../models');

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const toVideo = ({ videoId, title, channel, duration, views, thumbnail }) => ({
  videoId,
  title,
  channel,
  duration: duration || '',
  views: views || '',
  thumbnail: thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  url: `https://www.youtube.com/watch?v=${videoId}`,
  embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
});

async function searchWithApi(query, max) {
  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    maxResults: String(max),
    q: query,
    safeSearch: 'strict',
    videoEmbeddable: 'true',
    relevanceLanguage: 'en',
    key: process.env.YOUTUBE_API_KEY,
  });
  const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`);
  if (!res.ok) throw new Error(`YouTube API ${res.status}`);
  const data = await res.json();
  return (data.items || []).map((it) =>
    toVideo({
      videoId: it.id.videoId,
      title: it.snippet.title,
      channel: it.snippet.channelTitle,
      thumbnail: it.snippet.thumbnails?.high?.url,
    })
  );
}

/** Walks the ytInitialData tree and collects every `videoRenderer` node. */
function collectVideoRenderers(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (node.videoRenderer) out.push(node.videoRenderer);
  for (const v of Object.values(node)) if (v && typeof v === 'object') collectVideoRenderers(v, out);
  return out;
}

async function searchWithoutKey(query, max) {
  // sp=EgIQAQ%3D%3D → filter "Videos only"
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgIQAQ%253D%253D`;
  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' } });
  if (!res.ok) throw new Error(`YouTube search ${res.status}`);
  const html = await res.text();
  const m = html.match(/var ytInitialData\s*=\s*(\{.+?\});\s*<\/script>/s);
  if (!m) throw new Error('Could not parse YouTube results');
  const data = JSON.parse(m[1]);
  const seen = new Set();
  const videos = [];
  for (const r of collectVideoRenderers(data)) {
    if (!r.videoId || seen.has(r.videoId)) continue;
    if (!r.lengthText) continue; // skip live streams / upcoming
    seen.add(r.videoId);
    videos.push(
      toVideo({
        videoId: r.videoId,
        title: r.title?.runs?.map((x) => x.text).join('') || '',
        channel: r.ownerText?.runs?.[0]?.text || r.longBylineText?.runs?.[0]?.text || '',
        duration: r.lengthText?.simpleText,
        views: r.shortViewCountText?.simpleText || r.viewCountText?.simpleText,
        thumbnail: r.thumbnail?.thumbnails?.slice(-1)[0]?.url?.split('?')[0],
      })
    );
    if (videos.length >= max) break;
  }
  return videos;
}

/**
 * @param {string} topic  e.g. "React.js"
 * @param {{max?: number, suffix?: string, force?: boolean}} opts
 */
async function getVideosForTopic(topic, { max = 6, suffix = 'tutorial for beginners', force = false } = {}) {
  const query = `${String(topic).trim()} ${suffix || ''}`.trim();
  const key = query.toLowerCase();

  if (!force) {
    const cached = await VideoCache.findOne({ topic: key }).lean();
    if (cached && cached.videos?.length) return cached.videos.slice(0, max);
  }

  let videos = [];
  let source = 'none';
  try {
    if (process.env.YOUTUBE_API_KEY) {
      videos = await searchWithApi(query, max);
      source = 'api';
    }
  } catch (e) {
    console.warn('[youtube] API failed, falling back:', e.message);
  }
  if (!videos.length) {
    // YouTube sometimes returns an empty results page when throttled → back off and retry.
    for (let attempt = 0; attempt < 3 && !videos.length; attempt++) {
      if (attempt) await new Promise((r) => setTimeout(r, 1500 * 2 ** attempt));
      try {
        videos = await searchWithoutKey(query, max);
        source = 'scrape';
      } catch (e) {
        console.warn('[youtube] search failed:', e.message);
      }
    }
  }

  if (videos.length) {
    await VideoCache.findOneAndUpdate(
      { topic: key },
      { topic: key, videos, source, fetchedAt: new Date() },
      { upsert: true }
    );
  }
  return videos;
}

module.exports = { getVideosForTopic, toVideo };
