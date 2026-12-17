import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FlowBackdrop } from '../components/common/FlowBackdrop';
import { Compass, Menu, X, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
/** Smoothly scrolls to a landing-page section and briefly highlights it so the jump is visible. */
const goToSection = (event, id) => {
    event.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('flash-highlight');
    void el.offsetWidth; // restart the animation if it is already running
    el.classList.add('flash-highlight');
    setTimeout(() => el.classList.remove('flash-highlight'), 1800);
};
export const PublicLayout = ({ children }) => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const navigate = useNavigate();
    return (<div className="relative isolate min-h-screen flex flex-col text-neutral-900 selection:bg-neutral-900 selection:text-white">
      <FlowBackdrop layerClass="-z-10" />
      {/* Main Navbar */}
      <header className="sticky top-3 z-40 mx-3 sm:mx-6 mt-3 rounded-full backdrop-blur-xl bg-white/90 shadow-card ring-1 ring-black/5">
        <div className="relative h-14 px-4 sm:px-6 flex items-center justify-between">
          {/* Brand Logo - Aligned to left content boundary */}
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0 z-10">
            <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white">
              <Compass className="w-4.5 h-4.5"/>
            </div>
            <span className="font-semibold text-sm sm:text-base tracking-tight text-neutral-900">
              SkillBridge
            </span>
          </Link>

          {/* Desktop Navigation Links - Centered */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-9 text-sm xl:text-base font-bold whitespace-nowrap text-neutral-700 absolute left-1/2 -translate-x-1/2">
            <a href="#how-it-works" className="hover:text-neutral-900 transition-colors" onClick={(e) => goToSection(e, 'how-it-works')}>
              How It Works
            </a>
            <a href="#students-card" className="hover:text-neutral-900 transition-colors" onClick={(e) => goToSection(e, 'students-card')}>
              For Students
            </a>
            <a href="#employer-features" className="hover:text-neutral-900 transition-colors" onClick={(e) => goToSection(e, 'employer-features')}>
              For Employers
            </a>
            <a href="#gap-analysis" className="hover:text-neutral-900 transition-colors" onClick={(e) => goToSection(e, 'gap-analysis')}>
              Gap Analysis
            </a>
            <Link to="/learn" className="hover:text-neutral-900 transition-colors">
              Free Learning
            </Link>
          </nav>

          {/* Desktop Action Buttons - Aligned to right content boundary */}
          <div className="hidden sm:flex items-center gap-2.5 flex-shrink-0 z-10">
            <Button variant="ghost" size="md" className="!text-base !font-bold" onClick={() => navigate('/login')}>
              Sign In
            </Button>
            <Button variant="primary" size="md" className="!text-base !font-bold" onClick={() => navigate('/register')} rightIcon={<ArrowRight className="w-4 h-4"/>}>
              Get Started
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button type="button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-1.5 rounded-md transition-colors text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100" aria-label="Toggle menu">
            {mobileMenuOpen ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
          </button>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (<div className="lg:hidden rounded-3xl mt-2 px-4 py-4 space-y-3 animate-in slide-in-from-top duration-150 bg-white shadow-card">
            <nav className="flex flex-col space-y-2 text-sm font-semibold text-neutral-700">
              <a href="#how-it-works" onClick={(e) => { setMobileMenuOpen(false); goToSection(e, 'how-it-works'); }} className="py-1 hover:text-neutral-900">
                How It Works
              </a>
              <a href="#students-card" onClick={(e) => { setMobileMenuOpen(false); goToSection(e, 'students-card'); }} className="py-1 hover:text-neutral-900">
                For Students
              </a>
              <a href="#employer-features" onClick={(e) => { setMobileMenuOpen(false); goToSection(e, 'employer-features'); }} className="py-1 hover:text-neutral-900">
                For Employers
              </a>
              <a href="#gap-analysis" onClick={(e) => { setMobileMenuOpen(false); goToSection(e, 'gap-analysis'); }} className="py-1 hover:text-neutral-900">
                Gap Analysis
              </a>
            </nav>

            <div className="pt-2 border-t border-neutral-100 flex flex-col gap-1.5">
              <Button variant="secondary" size="xs" className="w-full justify-center" onClick={() => {
                setMobileMenuOpen(false);
                navigate('/login');
            }}>
                Sign In
              </Button>
              <Button variant="primary" size="xs" className="w-full justify-center" onClick={() => {
                setMobileMenuOpen(false);
                navigate('/register');
            }}>
                Get Started
              </Button>
            </div>
          </div>)}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="px-3 sm:px-6 pb-6 pt-16 text-sm text-neutral-600">
        <div className="max-w-[1400px] mx-auto space-y-14">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div className="space-y-4 max-w-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white"><Compass className="w-4 h-4"/></div>
                <span className="font-bold text-lg text-neutral-900 tracking-tight">SkillBridge</span>
              </div>
              <p className="leading-relaxed">Verified skills, honest gap analysis and jobs that match, connecting students and employers on proof, not promises.</p>
            </div>
            <div className="space-y-3">
              <h4 className="text-base font-semibold text-neutral-900">Students</h4>
              <ul className="space-y-2">
                <li><a href="#how-it-works" className="hover:text-brand-600 transition-colors">Skill assessments</a></li>
                <li><a href="#gap-analysis" className="hover:text-brand-600 transition-colors">Gap diagnostic</a></li>
                <li><Link to="/learn" className="hover:text-brand-600 transition-colors">Free learning</Link></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="text-base font-semibold text-neutral-900">Employers</h4>
              <ul className="space-y-2">
                <li><a href="#employer-features" className="hover:text-brand-600 transition-colors">Verified pipeline</a></li>
                <li><a href="#employer-features" className="hover:text-brand-600 transition-colors">Post vacancies</a></li>
                <li><Link to="/register" className="hover:text-brand-600 transition-colors">Register workspace</Link></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="text-base font-semibold text-neutral-900">Account</h4>
              <ul className="space-y-2">
                <li><Link to="/login" className="hover:text-brand-600 transition-colors">Sign in</Link></li>
                <li><Link to="/register" className="hover:text-brand-600 transition-colors">Create account</Link></li>
                <li><a href="#metrics" className="hover:text-brand-600 transition-colors">Metrics</a></li>
              </ul>
            </div>
          </div>
          <div className="rounded-2xl px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-white/70 text-neutral-500">
            <p>© 2026 SkillBridge. All rights reserved.</p>
            <div className="flex items-center gap-6"><span>Privacy</span><span>Terms</span><span>Security</span></div>
          </div>
        </div>
      </footer>
    </div>);
};
