import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/** Large serif "Welcome back, Name!" row used at the top of every dashboard, with an optional quick-tip pill. */
export const WelcomeBar = ({ name, tip, tipTo }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
    <h1 className="text-neutral-900 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] pb-1">
      Welcome back,<br />{name}!
    </h1>
    {tip && (
      <Link to={tipTo || '#'} className="inline-flex items-center gap-2 self-start sm:self-end rounded-full bg-white px-4 py-2.5 text-xs shadow-card ring-1 ring-white/20 hover:ring-white/40 transition">
        <span aria-hidden="true">👋</span>
        <span className="text-neutral-500">Pro Tip:</span>
        <span className="font-medium text-brand-600">{tip}</span>
        <ChevronRight className="w-3.5 h-3.5 text-brand-600" />
      </Link>
    )}
  </div>
);
