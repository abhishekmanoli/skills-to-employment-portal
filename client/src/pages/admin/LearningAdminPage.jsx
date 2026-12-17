import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Pin, Download, Loader2, Eye } from 'lucide-react';
import { adminApi } from '../../services/adminService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { VideoEmbed } from '../../components/common/VideoEmbed';
import { PageHeader, Loading, ErrorNote, Field, inputCls, useAdminData } from './adminUi';

/**
 * Learning Library manager — coverage of stored YouTube videos per category,
 * bulk fetch for missing topics, and per-topic refresh / pinning of exact videos.
 */
export const LearningAdminPage = () => {
  const { success, error: toastError, info } = useToast();
  const cats = useAdminData(() => adminApi.learningCategories());
  const [active, setActive] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [busySlug, setBusySlug] = useState('');
  const [editing, setEditing] = useState(null);
  const [preview, setPreview] = useState(null);

  const categories = useMemo(() => cats.data || [], [cats.data]);
  const total = categories.reduce((a, c) => a + c.topicCount, 0);
  const covered = categories.reduce((a, c) => a + c.topicsWithVideos, 0);

  useEffect(() => {
    if (!active && categories[0]) setActive(categories[0].slug);
  }, [categories, active]);

  const loadTopics = async (slug) => {
    setLoadingTopics(true);
    try {
      setTopics(await adminApi.learningTopics(slug));
    } catch (e) {
      toastError(e.message);
    } finally {
      setLoadingTopics(false);
    }
  };
  useEffect(() => {
    if (active) loadTopics(active);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const replaceTopic = (t) => setTopics((prev) => prev.map((x) => (x.slug === t.slug ? t : x)));

  const refresh = async (t) => {
    setBusySlug(t.slug);
    try {
      const updated = await adminApi.refreshTopic(t.slug);
      replaceTopic(updated);
      updated.videos.length ? success(`Stored ${updated.videos.length} new videos for "${t.title}".`) : toastError('YouTube returned no videos — try a different search query.');
      cats.reload();
    } catch (e) {
      toastError(e.message);
    } finally {
      setBusySlug('');
    }
  };

  const fetchMissing = async () => {
    try {
      const r = await adminApi.fetchCategoryVideos(active);
      if (!r.queued) return info('Every topic in this category already has videos.');
      info(`Fetching videos for ${r.queued} topics in the background. This page updates every few seconds.`);
      let n = 0;
      const timer = setInterval(async () => {
        n += 1;
        await Promise.all([cats.reload(), loadTopics(active)]);
        if (n > 40) clearInterval(timer);
      }, 5000);
      setTimeout(() => clearInterval(timer), 5000 * 41);
    } catch (e) {
      toastError(e.message);
    }
  };

  const saveEdit = async () => {
    const { topic, searchQuery, urls } = editing;
    const videoUrls = urls.split(/\s|,/).map((u) => u.trim()).filter(Boolean);
    setBusySlug(topic.slug);
    try {
      const body = videoUrls.length ? { videoUrls } : { searchQuery };
      if (videoUrls.length && searchQuery !== (topic.searchQuery || '')) await adminApi.updateTopic(topic.slug, { searchQuery });
      const updated = await adminApi.updateTopic(topic.slug, body);
      replaceTopic(updated);
      success(videoUrls.length ? `Pinned ${updated.videos.length} video(s).` : 'Search query saved and videos refreshed.');
      setEditing(null);
      cats.reload();
    } catch (e) {
      toastError(e.message);
    } finally {
      setBusySlug('');
    }
  };

  const activeCat = categories.find((c) => c.slug === active);

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Learning Library"
        description={`${covered} of ${total} topics have YouTube videos stored in MongoDB (${total ? Math.round((covered / total) * 100) : 0}%). Topics without videos are fetched automatically the first time a job seeker opens them.`}
      />
      <ErrorNote error={cats.error} />

      {cats.loading && !categories.length ? (
        <Loading />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-neutral-200 p-2 max-h-[75vh] overflow-y-auto">
            {categories.map((c) => {
              const pct = Math.round((c.topicsWithVideos / c.topicCount) * 100);
              return (
                <button
                  key={c.slug}
                  onClick={() => setActive(c.slug)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs space-y-1 transition-colors ${active === c.slug ? 'bg-neutral-100' : 'hover:bg-neutral-50'}`}
                >
                  <div className="flex justify-between gap-2">
                    <span className="truncate font-medium text-neutral-800">{c.order}. {c.category}</span>
                    <span className="text-neutral-500 flex-shrink-0">{c.topicsWithVideos}/{c.topicCount}</span>
                  </div>
                  <div className="h-1 rounded-full bg-neutral-200 overflow-hidden">
                    <div className="h-full rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
                  </div>
                </button>
              );
            })}
          </aside>

          <section className="lg:col-span-8 bg-white rounded-2xl border border-neutral-200">
            <div className="p-4 border-b border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-neutral-900">{activeCat?.category}</h3>
                <p className="text-[11px] text-neutral-500">{activeCat?.topicsWithVideos} of {activeCat?.topicCount} topics have videos</p>
              </div>
              <Button size="xs" variant="secondary" leftIcon={<Download className="w-3.5 h-3.5" />} onClick={fetchMissing} disabled={activeCat && activeCat.topicsWithVideos === activeCat.topicCount}>
                Fetch missing videos
              </Button>
            </div>
            {loadingTopics && !topics.length ? (
              <Loading />
            ) : (
              <ul className="divide-y divide-neutral-100">
                {topics.map((t) => (
                  <li key={t.slug} className="p-3 flex items-start gap-3">
                    <div className="flex -space-x-2 flex-shrink-0 w-20">
                      {t.videos.slice(0, 3).map((v) => (
                        <img key={v.videoId} src={v.thumbnail} alt="" className="w-9 h-6 rounded object-cover border-2 border-white" loading="lazy" />
                      ))}
                      {!t.videos.length && <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">No videos</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-neutral-900">{t.title}</p>
                      <p className="text-[11px] text-neutral-500 truncate">Search: “{t.searchQuery || t.title}”{t.videosFetchedAt ? ` • updated ${new Date(t.videosFetchedAt).toLocaleDateString('en-IN')}` : ''}</p>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      {t.videos.length > 0 && <Button size="xs" variant="ghost" title="Preview" onClick={() => setPreview(t)}><Eye className="w-3.5 h-3.5" /></Button>}
                      <Button size="xs" variant="ghost" title="Search YouTube again" disabled={busySlug === t.slug} onClick={() => refresh(t)}>
                        {busySlug === t.slug ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                      </Button>
                      <Button size="xs" variant="ghost" title="Edit search / pin videos" onClick={() => setEditing({ topic: t, searchQuery: t.searchQuery || '', urls: '' })}><Pin className="w-3.5 h-3.5" /></Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing ? editing.topic.title : ''} size="md">
        {editing && (
          <div className="space-y-3">
            <Field label="YouTube search query" hint="Saving a new query searches YouTube again and stores the top results.">
              <input className={inputCls} value={editing.searchQuery} onChange={(e) => setEditing({ ...editing, searchQuery: e.target.value })} />
            </Field>
            <Field label="…or pin exact videos" hint="Paste YouTube links (one per line). These replace the search results.">
              <textarea rows={4} className={inputCls} value={editing.urls} onChange={(e) => setEditing({ ...editing, urls: e.target.value })} placeholder={'https://www.youtube.com/watch?v=...\nhttps://youtu.be/...'} />
            </Field>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
              <Button size="sm" isLoading={busySlug === editing.topic.slug} onClick={saveEdit}>Save</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!preview} onClose={() => setPreview(null)} title={preview?.title || ''} size="xl">
        {preview && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {preview.videos.map((v) => <VideoEmbed key={v.videoId} video={v} eager={false} />)}
          </div>
        )}
      </Modal>
    </div>
  );
};
