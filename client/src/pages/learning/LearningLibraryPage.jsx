import React, { useEffect, useMemo, useState } from 'react';
import { Search, BookOpen, Loader2, RefreshCw, ChevronRight } from 'lucide-react';
import { learningService } from '../../services/miscServices';
import { useAuth } from '../../context/AuthContext';
import { VideoEmbed } from '../../components/common/VideoEmbed';
import { cn } from '../../utils/cn';

/**
 * Learning Library — the "Youth Employability & Life-Readiness" topic map.
 * Categories and topics live in MongoDB (learningtopics). When a topic is opened
 * the API returns its stored YouTube links — fetching & storing them the first time.
 */
export const LearningLibraryPage = () => {
  const { isAdmin } = useAuth();
  const [categories, setCategories] = useState([]);
  const [activeCat, setActiveCat] = useState(null);
  const [topics, setTopics] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null); // full topic with videos
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    learningService
      .categories()
      .then((c) => {
        setCategories(c);
        setActiveCat(c[0]?.slug || null);
      })
      .catch((e) => setErr(e.message));
  }, []);

  // Load topics for the active category, or search across all categories.
  useEffect(() => {
    if (!activeCat && !query) return;
    setLoadingTopics(true);
    const t = setTimeout(() => {
      learningService
        .topics(query ? { q: query } : { category: activeCat })
        .then((rows) => {
          setTopics(rows);
          if (!query && rows[0]) openTopic(rows[0]);
        })
        .catch((e) => setErr(e.message))
        .finally(() => setLoadingTopics(false));
    }, query ? 300 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCat, query]);

  const openTopic = async (topic, refresh = false) => {
    setSelected(topic);
    if (topic.videos?.length && !refresh) return;
    setLoadingVideos(true);
    try {
      const full = await learningService.topic(topic.slug, refresh);
      setSelected(full);
      setTopics((prev) => prev.map((t) => (t.slug === full.slug ? full : t)));
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoadingVideos(false);
    }
  };

  const activeCategory = useMemo(() => categories.find((c) => c.slug === activeCat), [categories, activeCat]);
  const totalTopics = categories.reduce((a, c) => a + c.topicCount, 0);

  return (
    <div className="space-y-5 pb-12">
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-neutral-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5" /> Free Learning Library
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5 max-w-2xl">
            {totalTopics} employability & life-skills topics across {categories.length} areas, each with free YouTube lessons. Pick a topic and start watching.
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics (e.g. resume, Excel, SQL)"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
          />
        </div>
      </div>

      {err && <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{err}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Categories */}
        <aside className={cn('lg:col-span-3 bg-white rounded-xl border border-neutral-200 p-2 max-h-[75vh] overflow-y-auto', query && 'opacity-50')}>
          {categories.map((c) => (
            <button
              key={c.slug}
              onClick={() => {
                setQuery('');
                setActiveCat(c.slug);
              }}
              className={cn(
                'w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors',
                activeCat === c.slug && !query ? 'bg-neutral-900 text-white' : 'text-neutral-700 hover:bg-neutral-100'
              )}
            >
              <span className="truncate">
                <span className="opacity-60 mr-1">{c.order}.</span>
                {c.category}
              </span>
              <span className={cn('text-[10px] flex-shrink-0', activeCat === c.slug && !query ? 'text-neutral-300' : 'text-neutral-400')}>{c.topicCount}</span>
            </button>
          ))}
        </aside>

        {/* Topics */}
        <section className="lg:col-span-3 bg-white rounded-xl border border-neutral-200 p-2 max-h-[75vh] overflow-y-auto">
          <p className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            {query ? `Results for “${query}”` : activeCategory?.category}
          </p>
          {activeCategory?.note && !query && <p className="px-2 pb-2 text-[11px] text-neutral-500">{activeCategory.note}</p>}
          {loadingTopics ? (
            <div className="p-4 flex justify-center"><Loader2 className="w-4 h-4 animate-spin text-neutral-400" /></div>
          ) : topics.length === 0 ? (
            <p className="p-3 text-xs text-neutral-500">No topics found.</p>
          ) : (
            topics.map((t) => (
              <button
                key={t.slug}
                onClick={() => openTopic(t)}
                className={cn(
                  'w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-start gap-2 transition-colors',
                  selected?.slug === t.slug ? 'bg-neutral-100 text-neutral-900 font-medium' : 'text-neutral-700 hover:bg-neutral-50'
                )}
              >
                <ChevronRight className="w-3 h-3 mt-0.5 flex-shrink-0 text-neutral-400" />
                <span className="flex-1">{t.title}</span>
                {t.videos?.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" title="Videos ready" />}
              </button>
            ))
          )}
        </section>

        {/* Videos */}
        <section className="lg:col-span-6 bg-white rounded-xl border border-neutral-200 p-4 space-y-3 min-h-[300px]">
          {!selected ? (
            <p className="text-sm text-neutral-500">Select a topic to see its videos.</p>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-neutral-500">{selected.category}</p>
                  <h3 className="text-base font-semibold text-neutral-900">{selected.title}</h3>
                </div>
                {isAdmin && (
                  <button
                    onClick={() => openTopic(selected, true)}
                    className="text-xs inline-flex items-center gap-1 text-neutral-500 hover:text-neutral-900"
                    title="Search YouTube again and store new links"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh videos
                  </button>
                )}
              </div>
              {loadingVideos ? (
                <div className="flex items-center gap-2 text-xs text-neutral-500 py-10 justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" /> Finding the best free videos…
                </div>
              ) : selected.videos?.length ? (
                <div className="space-y-4">
                  <VideoEmbed video={selected.videos[0]} eager />
                  {selected.videos.length > 1 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selected.videos.slice(1).map((v) => (
                        <VideoEmbed key={v.videoId} video={v} eager={false} />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-neutral-500 py-6">No videos found for this topic yet. Try again later.</p>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};
