import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, GraduationCap, Handshake, ShieldCheck, BookOpen } from 'lucide-react';

const ROLES = [
  {
    icon: GraduationCap,
    title: 'Students',
    tagline: 'Everything a job seeker needs, in one place.',
    points: [
      'Take rule-based skill assessments with instant scoring',
      'See your gap against real job blueprints',
      'Apply to verified vacancies and track every stage',
      'Build a profile and resume employers trust',
      'Get notified the moment your status changes',
      'Close gaps with free trainings and videos',
    ],
  },
  {
    icon: Handshake,
    title: 'Employers & NGOs',
    tagline: 'Hire on proof, not on keywords.',
    points: [
      'Register your organisation and get verified',
      'Post vacancies for quick review and approval',
      'Rank candidates by skill-match percentage',
      'Review certified scores before you shortlist',
      'Move people through a pipeline board',
      'Update candidates as decisions are made',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Administrators',
    tagline: 'Keep the portal trustworthy, without spreadsheets.',
    points: [
      'Verify employers and approve vacancies',
      'Manage users and deactivate accounts safely',
      'Publish free trainings and learning content',
      'Track referrals from applied to hired',
      'Watch registrations on live dashboards',
      'Spot the most common skill gaps',
    ],
  },
  {
    icon: BookOpen,
    title: 'Free learning',
    tagline: 'Learn what the market is asking for, free.',
    points: [
      'Browse curated videos by skill and topic',
      'Follow trainings that close your gap',
      'Open to everyone, no sign-in needed',
      'Fresh content added by the admin team',
    ],
  },
];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Scroll-locked role showcase: the section is N viewports tall and its content is pinned (sticky) while scrolling.
 * Scroll progress drives which role card is active and how many of its points have appeared.
 */
export const RoleScroll = () => {
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      setProgress(scrollable > 0 ? clamp(-rect.top / scrollable, 0, 0.9999) : 0);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const count = ROLES.length;
  const active = Math.min(count - 1, Math.floor(progress * count));
  const local = progress * count - active; // 0..1 inside the active role's slice
  // Entry effect: the first card starts blurred and sharpens as the section begins to scroll.
  const introBlur = active === 0 ? clamp(1 - progress / 0.06, 0, 1) * 14 : 0;

  const jumpTo = (index) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((index + 0.04) / count) * scrollable, behavior: 'smooth' });
  };

  return (
    <section ref={sectionRef} id="roles" aria-label="Every role empowered" className="relative" style={{ height: `${count * 85 + 30}vh` }}>
      <div className="sticky top-0 h-screen flex flex-col items-center justify-center px-4 sm:px-6">
        <div className="text-center mb-8 sm:mb-10 space-y-2">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Built for everyone involved</span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900">One platform, every role empowered</h2>
        </div>

        <div className="relative w-full max-w-3xl h-[44rem] sm:h-[31rem]">
          {ROLES.map(({ icon: Icon, title, tagline, points }, i) => {
            const isActive = i === active;
            const visible = i < active ? points.length : isActive ? clamp(Math.ceil(local * 1.35 * points.length), progress < 0.015 ? 0 : 1, points.length) : 0;
            return (
              <article key={title} aria-hidden={!isActive} style={i === 0 && isActive ? { filter: `blur(${introBlur}px)`, opacity: 1 - introBlur / 40 } : undefined} className={`absolute inset-0 glass-light rounded-[32px] p-6 sm:p-9 transition-all duration-500 ease-out ${isActive ? 'opacity-100 translate-y-0 blur-0 scale-100' : 'opacity-0 translate-y-6 blur-md scale-[.97] pointer-events-none'}`}>
                <header className="flex items-center gap-4 pb-5 border-b border-black/10">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-white flex items-center justify-center flex-shrink-0"><Icon className="w-6 h-6"/></div>
                  <div>
                    <h3 className="text-2xl font-extrabold tracking-tight text-neutral-900">{title}</h3>
                    <p className="text-neutral-600">{tagline}</p>
                  </div>
                </header>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {points.map((text, n) => (
                    <li key={text} className={`flex items-start gap-3 rounded-2xl bg-white/70 ring-1 ring-black/5 p-3.5 text-sm sm:text-base text-neutral-800 transition-all duration-500 ${n < visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}>
                      <CheckCircle2 className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5"/>
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <nav aria-label="Roles" className="absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 flex flex-col gap-3">
          {ROLES.map(({ title }, i) => (
            <button key={title} type="button" onClick={() => jumpTo(i)} aria-label={`Show ${title}`} aria-current={i === active} className={`w-3 h-3 rounded-full transition-all ${i === active ? 'bg-orange-600 scale-125' : 'bg-neutral-900/20 hover:bg-neutral-900/40'}`}/>
          ))}
        </nav>
      </div>
    </section>
  );
};
