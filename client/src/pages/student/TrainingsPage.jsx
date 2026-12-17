import { SelectMenu } from '@/components/ui/SelectMenu';
import React, { useMemo, useState } from 'react';
import { GraduationCap, MapPin, Clock, ExternalLink, CheckCircle2, Loader2 } from 'lucide-react';
import { trainingService } from '../../services/trainingService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { VideoEmbed } from '../../components/common/VideoEmbed';

/** FR3 / UC3 / UC4 — free training catalogue with filters, enrollment and video lessons. */
export const TrainingsPage = () => {
  const { success, error, info } = useToast();
  const trainings = trainingService.getTrainings();
  const [skill, setSkill] = useState('');
  const [mode, setMode] = useState('');
  const [location, setLocation] = useState('');
  const [enrollments, setEnrollments] = useState(() => trainingService.getEnrollments());
  const [open, setOpen] = useState(null);
  const [loading, setLoading] = useState(false);

  const allSkills = useMemo(() => [...new Set(trainings.flatMap((t) => t.skillTags))].sort(), [trainings]);
  const filtered = trainings.filter(
    (t) =>
      (!skill || t.skillTags.includes(skill)) &&
      (!mode || t.mode === mode) &&
      (!location || t.location.toLowerCase().includes(location.toLowerCase()))
  );
  const enrollmentFor = (id) => enrollments.find((e) => e.trainingId === id);

  const openCourse = async (t) => {
    setOpen({ ...t, videos: [] });
    setLoading(true);
    try {
      setOpen(await trainingService.getTraining(t.id));
    } catch (e) {
      error(e.message);
    } finally {
      setLoading(false);
    }
  };

  const enroll = async (t) => {
    try {
      const res = await trainingService.enroll(t.id);
      setEnrollments(trainingService.getEnrollments());
      res.alreadyEnrolled ? info('You are already enrolled in this course.') : success(`Enrolled in ${t.title}.`, 'Enrolled');
    } catch (e) {
      error(e.message);
    }
  };

  const onVideoPlay = (video) => {
    const e = open && enrollmentFor(open.id);
    if (!e || e.completedVideoIds?.includes(video.videoId)) return;
    trainingService.markVideoWatched(e.id, video.videoId).then(() => setEnrollments(trainingService.getEnrollments()));
  };

  const select = 'text-sm rounded-lg border border-neutral-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10';

  return (
    <div className="space-y-6 pb-12">
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-card space-y-3">
        <div>
          <h2 className="text-xl font-semibold text-neutral-900">Free Training</h2>
          <p className="text-xs sm:text-sm text-neutral-500">Government, NGO and open courses — every course here costs ₹0.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <SelectMenu className={select} value={skill} onChange={(e) => setSkill(e.target.value)}>
            <option value="">All skills</option>
            {allSkills.map((s) => <option key={s}>{s}</option>)}
          </SelectMenu>
          <SelectMenu className={select} value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="">Online & offline</option>
            <option value="online">Online</option>
            <option value="offline">Offline (in person)</option>
          </SelectMenu>
          <input className={select} placeholder="Location (e.g. Belagavi)" value={location} onChange={(e) => setLocation(e.target.value)} />
          {(skill || mode || location) && (
            <Button variant="ghost" size="sm" onClick={() => { setSkill(''); setMode(''); setLocation(''); }}>Clear filters</Button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center text-sm text-neutral-500">No free courses match these filters. Try clearing them.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((t) => {
            const e = enrollmentFor(t.id);
            return (
              <div key={t.id} className="bg-white rounded-2xl border border-neutral-200 p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900">{t.title}</h3>
                    <p className="text-xs text-neutral-500">{t.provider}</p>
                  </div>
                  <Badge variant="success">Free</Badge>
                </div>
                <div className="flex flex-wrap gap-1">
                  {t.skillTags.map((s) => <Badge key={s} variant="outline">{s}</Badge>)}
                </div>
                <div className="flex flex-wrap gap-3 text-[11px] text-neutral-500">
                  <span className="inline-flex items-center gap-1"><GraduationCap className="w-3 h-3" /> {t.mode === 'online' ? 'Online' : 'Offline'} • {t.level}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {t.durationWeeks} weeks</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {t.location}</span>
                </div>
                {e && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-neutral-600"><span>Progress</span><span>{e.progress}%</span></div>
                    <div className="h-1.5 rounded-full bg-neutral-100 overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: `${e.progress}%` }} /></div>
                  </div>
                )}
                <div className="mt-auto flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openCourse(t)}>Watch lessons</Button>
                  {e ? (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-700"><CheckCircle2 className="w-3.5 h-3.5" /> Enrolled</span>
                  ) : (
                    <Button size="sm" onClick={() => enroll(t)}>Enroll</Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={!!open} onClose={() => setOpen(null)} title={open?.title || ''} size="xl">
        {open && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
              <span>{open.provider} • {open.durationWeeks} weeks • {open.mode}</span>
              {open.link && (
                <a href={open.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-neutral-900 hover:underline">
                  Official course page <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            {!enrollmentFor(open.id) && <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">Enroll to track your progress — each video you play counts toward completion.</p>}
            {loading ? (
              <div className="py-10 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-neutral-400" /></div>
            ) : open.videos?.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[65vh] overflow-y-auto pr-1">
                {open.videos.map((v) => (
                  <div key={v.videoId} className="relative">
                    <VideoEmbed video={v} eager={false} onPlay={onVideoPlay} />
                    {enrollmentFor(open.id)?.completedVideoIds?.includes(v.videoId) && (
                      <span className="absolute top-2 left-2 text-[10px] bg-emerald-600 text-white rounded px-1.5 py-0.5">Watched</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-500">No videos available for this course yet.</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
