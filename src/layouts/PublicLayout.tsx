import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Menu, X, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';

export interface PublicLayoutProps {
  children: React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-neutral-900 flex flex-col selection:bg-neutral-900 selection:text-white">
      {/* Main Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
        <div className="relative landing-container h-16 flex items-center justify-between">
          {/* Brand Logo - Aligned to left content boundary */}
          <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0 z-10">
            <div className="w-8 h-8 rounded-lg bg-neutral-900 flex items-center justify-center text-white shadow-2xs">
              <Compass className="w-4.5 h-4.5" />
            </div>
            <span className="font-semibold text-sm sm:text-base tracking-tight text-neutral-900">
              SkillBridge
            </span>
          </Link>

          {/* Desktop Navigation Links - Centered */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-medium text-neutral-600 absolute left-1/2 -translate-x-1/2">
            <a
              href="#how-it-works"
              className="hover:text-neutral-900 transition-colors"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              How It Works
            </a>
            <a
              href="#student-features"
              className="hover:text-neutral-900 transition-colors"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('student-features')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              For Students
            </a>
            <a
              href="#employer-features"
              className="hover:text-neutral-900 transition-colors"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('employer-features')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              For Employers
            </a>
            <a
              href="#gap-analysis"
              className="hover:text-neutral-900 transition-colors"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('gap-analysis')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Gap Analysis
            </a>
            <Link
              to="/design-system"
              className="px-2.5 py-1 rounded-md bg-neutral-100 text-neutral-600 hover:text-neutral-900 transition-colors"
            >
              Design System
            </Link>
          </nav>

          {/* Desktop Action Buttons - Aligned to right content boundary */}
          <div className="hidden sm:flex items-center gap-2.5 flex-shrink-0 z-10">
            <Button
              variant="ghost"
              size="xs"
              onClick={() => navigate('/login')}
            >
              Sign In
            </Button>
            <Button
              variant="primary"
              size="xs"
              onClick={() => navigate('/register')}
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            >
              Get Started
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-neutral-200 bg-white px-4 py-4 space-y-3 animate-in slide-in-from-top duration-150">
            <nav className="flex flex-col space-y-2 text-xs font-medium text-neutral-700">
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-neutral-900"
              >
                How It Works
              </a>
              <a
                href="#student-features"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-neutral-900"
              >
                For Students
              </a>
              <a
                href="#employer-features"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-neutral-900"
              >
                For Employers
              </a>
              <a
                href="#gap-analysis"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-neutral-900"
              >
                Gap Analysis
              </a>
              <Link
                to="/design-system"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-neutral-900 font-semibold"
              >
                Design System Sandbox
              </Link>
            </nav>

            <div className="pt-2 border-t border-neutral-100 flex flex-col gap-1.5">
              <Button
                variant="secondary"
                size="xs"
                className="w-full justify-center"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/login');
                }}
              >
                Sign In
              </Button>
              <Button
                variant="primary"
                size="xs"
                className="w-full justify-center"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/register');
                }}
              >
                Get Started
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Minimal Footer */}
      <footer className="bg-white border-t border-neutral-200 py-12 text-neutral-500 text-xs">
        <div className="landing-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-2 md:col-span-1 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-md bg-neutral-900 flex items-center justify-center text-white">
                  <Compass className="w-3 h-3" />
                </div>
                <span className="font-semibold text-neutral-900 text-xs">
                  SkillBridge
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                Objective competency diagnostics linking academic education directly to industry employment.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-neutral-900 text-xs">Students</h4>
              <ul className="space-y-1.5 text-[11px] text-neutral-500">
                <li><a href="#how-it-works" className="hover:text-neutral-900">Skill Assessments</a></li>
                <li><a href="#gap-analysis" className="hover:text-neutral-900">Gap Diagnostic</a></li>
                <li><Link to="/register" className="hover:text-neutral-900">Student Profile</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-neutral-900 text-xs">Employers</h4>
              <ul className="space-y-1.5 text-[11px] text-neutral-500">
                <li><a href="#employer-features" className="hover:text-neutral-900">Verified Pipeline</a></li>
                <li><a href="#employer-features" className="hover:text-neutral-900">Post Vacancies</a></li>
                <li><Link to="/register" className="hover:text-neutral-900">Register Workspace</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-neutral-900 text-xs">Platform</h4>
              <ul className="space-y-1.5 text-[11px] text-neutral-500">
                <li><Link to="/design-system" className="hover:text-neutral-900">Design System</Link></li>
                <li><a href="#metrics" className="hover:text-neutral-900">Metrics</a></li>
                <li><span className="text-neutral-400">REST API Ready</span></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-neutral-400">
            <p>© 2026 SkillBridge Support Portal. Minimalist Enterprise Architecture.</p>
            <div className="flex items-center gap-4">
              <span className="hover:text-neutral-600 cursor-pointer">Privacy</span>
              <span className="hover:text-neutral-600 cursor-pointer">Terms</span>
              <span className="hover:text-neutral-600 cursor-pointer">Security</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
