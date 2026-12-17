import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { FlowBackdrop } from './FlowBackdrop';

/** Split-screen frame shared by the login, register and forgot-password pages. */
export const AuthShell = ({ title, subtitle, children }) => (
  <div className="relative isolate overflow-hidden min-h-screen flex items-center justify-center p-3 sm:p-8">
    <FlowBackdrop layerClass="-z-10" />
    <div className="w-full max-w-5xl glass-light rounded-[28px] p-3 sm:p-4 grid lg:grid-cols-[1.05fr_1fr] gap-4">
      {/* Brand panel */}
      <aside className="relative hidden lg:flex flex-col justify-between rounded-3xl gradient-orange grain overflow-hidden p-9 min-h-[560px]">
        <h2 className="relative z-10 text-4xl font-medium leading-tight text-white tracking-tight">
          Turn verified skills into a real career.
        </h2>
        <p className="relative z-10 text-sm text-white/70 max-w-xs">
          Assess your skills, see the gap to the job you want, and get matched with employers who hire on proof.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex flex-col justify-center px-4 sm:px-10 py-8">
        <div className="w-full max-w-sm mx-auto space-y-6">
          <div className="space-y-4">
            <Link to="/" className="inline-flex w-11 h-11 rounded-full bg-brand-600 items-center justify-center text-white shadow-card" aria-label="SkillBridge home">
              <Compass className="w-5 h-5" />
            </Link>
            <div className="space-y-1.5">
              <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">{title}</h1>
              <p className="text-sm text-neutral-500">{subtitle}</p>
            </div>
          </div>
          <div className="border-t border-neutral-200 pt-6 space-y-5">{children}</div>
        </div>
      </main>
    </div>
  </div>
);
