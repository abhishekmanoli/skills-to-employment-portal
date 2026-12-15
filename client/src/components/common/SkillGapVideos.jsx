import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, Loader2 } from 'lucide-react';
import { api } from '../../services/api';
import { VideoEmbed } from './VideoEmbed';

/**
 * US05 — for every missing / weak skill of a vacancy, show free YouTube lessons.
 * Data: GET /api/match/:vacancyId/learning (videos are cached in MongoDB).
 */
export const SkillGapVideos = ({ vacancyId }) => {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!vacancyId) return;
    let alive = true;
    setLoading(true);
    api(`/match/${vacancyId}/learning`)
      .then((p) => alive && setPlan(p))
      .catch((e) => alive && setErr(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [vacancyId]);

  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-neutral-900 flex items-center gap-1.5"><PlayCircle className="w-4 h-4" /> Free video lessons for your skill gaps</h3>
          <p className="text-xs text-neutral-500">Watch these to close the gap, then retake the assessment to verify the skill.</p>
        </div>
        <Link to="/student/trainings" className="text-xs font-medium text-neutral-700 hover:underline">All free courses →</Link>
      </div>
      {loading ? (
        <div className="py-8 flex justify-center items-center gap-2 text-xs text-neutral-500"><Loader2 className="w-4 h-4 animate-spin" /> Finding videos…</div>
      ) : err ? (
        <p className="text-xs text-red-600">{err}</p>
      ) : !plan?.videos?.length ? (
        <p className="text-xs text-emerald-700">You already meet every required skill for this role. 🎉</p>
      ) : (
        plan.videos.map(({ skill, videos }) => (
          <div key={skill} className="space-y-2">
            <p className="text-xs font-semibold text-neutral-800">
              {skill}{' '}
              <span className="font-normal text-neutral-500">{plan.missing.includes(skill) ? '— missing' : '— below required level'}</span>
            </p>
            {videos.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {videos.map((v) => <VideoEmbed key={v.videoId} video={v} eager={false} />)}
              </div>
            ) : (
              <p className="text-[11px] text-neutral-500">No videos found for this skill.</p>
            )}
          </div>
        ))
      )}
    </div>
  );
};
