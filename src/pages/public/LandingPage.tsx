import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Briefcase,
  GraduationCap,
  Target,
  BarChart3,
  ShieldCheck,
  BookOpen,
  Zap,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<'frontend' | 'data' | 'cloud'>('frontend');

  const roleBlueprints = {
    frontend: {
      title: 'Frontend Engineer',
      matchScore: 84,
      requiredSkills: [
        { name: 'React.js', studentLevel: 92, requiredLevel: 85, status: 'verified' },
        { name: 'TypeScript', studentLevel: 80, requiredLevel: 80, status: 'verified' },
        { name: 'Tailwind CSS', studentLevel: 90, requiredLevel: 75, status: 'verified' },
        { name: 'Next.js & SSR', studentLevel: 55, requiredLevel: 75, status: 'gap' },
        { name: 'System Design', studentLevel: 45, requiredLevel: 70, status: 'gap' },
      ],
      recommendation: 'Complete Next.js App Router and Web Performance modules to reach 95% match readiness.',
    },
    data: {
      title: 'Data & Analytics Engineer',
      matchScore: 78,
      requiredSkills: [
        { name: 'Python', studentLevel: 88, requiredLevel: 80, status: 'verified' },
        { name: 'SQL & Database Design', studentLevel: 85, requiredLevel: 85, status: 'verified' },
        { name: 'Data Visualization', studentLevel: 75, requiredLevel: 70, status: 'verified' },
        { name: 'Pandas & NumPy', studentLevel: 60, requiredLevel: 80, status: 'gap' },
        { name: 'ETL Pipelines', studentLevel: 40, requiredLevel: 75, status: 'gap' },
      ],
      recommendation: 'Targeted course on Distributed Data Pipelines will close the 22% gap.',
    },
    cloud: {
      title: 'Cloud DevOps Associate',
      matchScore: 91,
      requiredSkills: [
        { name: 'Linux / Shell Scripting', studentLevel: 95, requiredLevel: 80, status: 'verified' },
        { name: 'Docker & Containers', studentLevel: 88, requiredLevel: 85, status: 'verified' },
        { name: 'CI/CD Automation', studentLevel: 82, requiredLevel: 80, status: 'verified' },
        { name: 'AWS Core Services', studentLevel: 85, requiredLevel: 85, status: 'verified' },
        { name: 'Kubernetes', studentLevel: 65, requiredLevel: 75, status: 'gap' },
      ],
      recommendation: 'Ready for placement! Top 10% candidate for cloud infrastructure entry roles.',
    },
  };

  const currentBlueprint = roleBlueprints[selectedRole];

  return (
    <div className="space-y-20 sm:space-y-28 lg:space-y-32 py-10 sm:py-16 lg:py-20">
      {/* 1. HERO SECTION – Fluid, Spacious, Balanced */}
      <section className="landing-container">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-14 xl:gap-20">
          {/* Left Column (~55% width) */}
          <div className="w-full lg:w-[55%] space-y-6 lg:space-y-7">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-medium border border-neutral-200">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
              <span>Skills-to-Employment Platform</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-5xl xl:text-[54px] font-semibold text-neutral-900 tracking-tight leading-[1.12] max-w-2xl">
              Bridge the gap from student learning to industry employment
            </h1>

            <p className="text-neutral-500 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl">
              An intelligent platform where students diagnose skill gaps, verify technical proficiencies, and connect directly to relevant job opportunities, while employers recruit certified talent.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <Button
                variant="primary"
                size="md"
                onClick={() => navigate('/register')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="px-6 py-2.5 text-sm"
              >
                Get Started as Student
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => navigate('/register')}
                className="px-6 py-2.5 text-sm"
              >
                Hire Certified Talent
              </Button>
            </div>

            {/* Social Proof / Feature indicators */}
            <div className="pt-4 border-t border-neutral-200/80 flex flex-wrap gap-y-2.5 gap-x-6 text-xs text-neutral-500">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-neutral-900 flex-shrink-0" />
                <span>Rule-based gap diagnostics</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-neutral-900 flex-shrink-0" />
                <span>Verified technical scores</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-neutral-900 flex-shrink-0" />
                <span>Synchronized recruitment board</span>
              </div>
            </div>
          </div>

          {/* Right Column (~45% width: Skill Gap Diagnostic Interface) */}
          <div className="w-full lg:w-[45%]">
            <Card className="p-6 sm:p-7 shadow-card border-neutral-200 space-y-5 bg-white w-full">
              <div className="flex items-center justify-between pb-3.5 border-b border-neutral-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-neutral-100 text-neutral-700 flex items-center justify-center">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-semibold text-neutral-900">
                      Skill Gap Diagnostic
                    </h4>
                    <p className="text-[11px] text-neutral-400">
                      Role Blueprint: {currentBlueprint.title}
                    </p>
                  </div>
                </div>

                <Badge variant="default" size="xs">
                  Interactive Preview
                </Badge>
              </div>

              {/* Role Switcher Pills */}
              <div className="flex rounded-lg bg-neutral-100 p-1 gap-1">
                <button
                  onClick={() => setSelectedRole('frontend')}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                    selectedRole === 'frontend'
                      ? 'bg-white text-neutral-900 shadow-xs'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  Frontend
                </button>
                <button
                  onClick={() => setSelectedRole('data')}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                    selectedRole === 'data'
                      ? 'bg-white text-neutral-900 shadow-xs'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  Data Eng
                </button>
                <button
                  onClick={() => setSelectedRole('cloud')}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                    selectedRole === 'cloud'
                      ? 'bg-white text-neutral-900 shadow-xs'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  Cloud DevOps
                </button>
              </div>

              {/* Match Score Display */}
              <div className="bg-neutral-50/80 p-4 rounded-xl border border-neutral-200/80 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-neutral-400 font-medium">Placement Match Readiness</span>
                  <div className="flex items-baseline gap-2.5 mt-0.5">
                    <span className="text-2xl sm:text-3xl font-bold text-neutral-900">
                      {currentBlueprint.matchScore}%
                    </span>
                    <span className="text-xs font-medium text-green-600 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> High Qualified Tier
                    </span>
                  </div>
                </div>

                <div className="w-12 h-12 rounded-full border-2 border-neutral-900 flex items-center justify-center font-bold text-sm text-neutral-900 bg-white shadow-2xs">
                  {currentBlueprint.matchScore}%
                </div>
              </div>

              {/* Competency Skill Bars */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase text-neutral-400 tracking-wider">
                    Requirement Comparison
                  </span>
                  <span className="text-[11px] text-neutral-400">Student / Required</span>
                </div>

                {currentBlueprint.requiredSkills.map((skill) => (
                  <div key={skill.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-neutral-800 flex items-center gap-1.5">
                        {skill.name}
                        {skill.status === 'verified' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                        ) : (
                          <span className="text-[10px] text-amber-600 font-medium">(Deficit)</span>
                        )}
                      </span>
                      <span className="text-neutral-400 font-mono text-[11px]">
                        {skill.studentLevel}% / {skill.requiredLevel}%
                      </span>
                    </div>
                    <div className="w-full bg-neutral-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          skill.status === 'verified' ? 'bg-neutral-900' : 'bg-amber-600'
                        }`}
                        style={{ width: `${skill.studentLevel}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Recommendation Callout */}
              <div className="p-3.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs text-neutral-600 leading-normal flex items-start gap-2.5">
                <Zap className="w-4 h-4 text-neutral-700 flex-shrink-0 mt-0.5" />
                <p>
                  <strong className="text-neutral-900">Curated Next Step:</strong> {currentBlueprint.recommendation}
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 2. PLATFORM METRICS BAR – Full-Width Fluid Container */}
      <section id="metrics" className="border-y border-neutral-200 bg-white py-12 lg:py-16">
        <div className="landing-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 text-center">
            <div className="space-y-1">
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight">
                92.4%
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-neutral-800">Placement Readiness</p>
              <p className="text-[11px] sm:text-xs text-neutral-400">Across verified candidates</p>
            </div>

            <div className="space-y-1">
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight">
                3.5x
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-neutral-800">Faster Shortlisting</p>
              <p className="text-[11px] sm:text-xs text-neutral-400">Zero resume keyword spam</p>
            </div>

            <div className="space-y-1">
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight">
                12,500+
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-neutral-800">Assessed Students</p>
              <p className="text-[11px] sm:text-xs text-neutral-400">From partner STEM institutes</p>
            </div>

            <div className="space-y-1">
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight">
                480+
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-neutral-800">Partner Employers</p>
              <p className="text-[11px] sm:text-xs text-neutral-400">Actively hiring certified talent</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS – Clean 4-Stage Sequential Cards */}
      <section id="how-it-works" className="landing-container scroll-mt-24">
        <div className="text-center space-y-2 mb-12 sm:mb-16">
          <Badge variant="default" size="xs">
            Workflow Architecture
          </Badge>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-neutral-900">
            How SkillBridge Works
          </h2>
          <p className="text-neutral-500 max-w-2xl mx-auto text-xs sm:text-sm lg:text-base">
            A structured rule-based process linking academic education directly to verified employment.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 relative">
            <span className="text-xs font-mono font-semibold text-neutral-400 mb-2.5 block">01</span>
            <div className="w-9 h-9 rounded-lg bg-neutral-100 text-neutral-800 flex items-center justify-center mb-4">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
            <h4 className="text-sm font-semibold text-neutral-900 mb-1.5">
              Profile & Skill Audit
            </h4>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Document your coursework, technical skills, projects, and career interests.
            </p>
          </Card>

          <Card className="p-6 relative">
            <span className="text-xs font-mono font-semibold text-neutral-400 mb-2.5 block">02</span>
            <div className="w-9 h-9 rounded-lg bg-neutral-100 text-neutral-800 flex items-center justify-center mb-4">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <h4 className="text-sm font-semibold text-neutral-900 mb-1.5">
              Rule-Based Assessment
            </h4>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Take objective quizzes with instant scoring. Real skill levels are certified without bias.
            </p>
          </Card>

          <Card className="p-6 relative">
            <span className="text-xs font-mono font-semibold text-neutral-400 mb-2.5 block">03</span>
            <div className="w-9 h-9 rounded-lg bg-neutral-100 text-neutral-800 flex items-center justify-center mb-4">
              <BarChart3 className="w-4.5 h-4.5" />
            </div>
            <h4 className="text-sm font-semibold text-neutral-900 mb-1.5">
              Automated Gap Analysis
            </h4>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Compare your scores against job blueprints. Uncover exact deficiencies and learning steps.
            </p>
          </Card>

          <Card className="p-6 relative">
            <span className="text-xs font-mono font-semibold text-neutral-400 mb-2.5 block">04</span>
            <div className="w-9 h-9 rounded-lg bg-neutral-100 text-neutral-800 flex items-center justify-center mb-4">
              <Briefcase className="w-4.5 h-4.5" />
            </div>
            <h4 className="text-sm font-semibold text-neutral-900 mb-1.5">
              Precision Employment
            </h4>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Apply with verified credentials. Employers review validated scores and fast-track interviews.
            </p>
          </Card>
        </div>
      </section>

      {/* 4. STUDENT & EMPLOYER FEATURES – Minimalist Cards */}
      <section id="student-features" className="landing-container scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* For Students */}
          <Card className="p-7 sm:p-8 space-y-5">
            <div className="space-y-1.5">
              <Badge variant="brand" size="xs">For Students</Badge>
              <h3 className="text-lg sm:text-xl font-semibold text-neutral-900">
                Turn Learning into Verified Employability
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
                Objective competency proofs to distinguish your capabilities.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 text-xs sm:text-sm text-neutral-700">
                <CheckCircle2 className="w-4 h-4 text-neutral-900 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-neutral-900">Objective Skill Badges:</strong> Standardized test scoring replaces keyword inflation on resumes.
                </div>
              </div>
              <div className="flex items-start gap-3 text-xs sm:text-sm text-neutral-700">
                <CheckCircle2 className="w-4 h-4 text-neutral-900 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-neutral-900">Transparent Gap Engine:</strong> Clear visibility into why you match or miss job criteria.
                </div>
              </div>
              <div className="flex items-start gap-3 text-xs sm:text-sm text-neutral-700">
                <CheckCircle2 className="w-4 h-4 text-neutral-900 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-neutral-900">Synchronized Tracking:</strong> Real-time status updates directly from employer review desks.
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/register')}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Create Student Account
              </Button>
            </div>
          </Card>

          {/* For Employers */}
          <Card id="employer-features" className="p-7 sm:p-8 space-y-5 scroll-mt-24">
            <div className="space-y-1.5">
              <Badge variant="default" size="xs">For Employers</Badge>
              <h3 className="text-lg sm:text-xl font-semibold text-neutral-900">
                Recruit Pre-Assessed Candidates
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
                Shortlist candidates with pre-validated proficiency scores.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 text-xs sm:text-sm text-neutral-700">
                <CheckCircle2 className="w-4 h-4 text-neutral-900 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-neutral-900">Pre-Screened Proficiencies:</strong> Evaluate scores in React, TypeScript, Python, or SQL upfront.
                </div>
              </div>
              <div className="flex items-start gap-3 text-xs sm:text-sm text-neutral-700">
                <CheckCircle2 className="w-4 h-4 text-neutral-900 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-neutral-900">Match Percentage Ranking:</strong> Focus recruiter attention on candidates scoring 80%+.
                </div>
              </div>
              <div className="flex items-start gap-3 text-xs sm:text-sm text-neutral-700">
                <CheckCircle2 className="w-4 h-4 text-neutral-900 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-neutral-900">Pipeline Board:</strong> Shortlist, interview, and manage decisions in a unified workspace.
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/register')}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Post Vacancies
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* 5. BENEFITS BENTO GRID – Clean, Crisp */}
      <section id="benefits" className="landing-container">
        <div className="text-center space-y-2 mb-12">
          <Badge variant="default" size="xs">
            Core Advantages
          </Badge>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-neutral-900">
            Why Competency-First Matching Wins
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <CardHeader className="mb-2">
              <div className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-800 flex items-center justify-center mb-3">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <CardTitle>Zero Resume Exaggeration</CardTitle>
              <CardDescription>
                Skills are validated through quizzes, preventing inflated claims and establishing recruiter trust.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="p-6">
            <CardHeader className="mb-2">
              <div className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-800 flex items-center justify-center mb-3">
                <Target className="w-4 h-4" />
              </div>
              <CardTitle>Actionable Career Clarity</CardTitle>
              <CardDescription>
                Students do not just get rejections; they receive specific diagnostic breakdowns of what to study.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="p-6">
            <CardHeader className="mb-2">
              <div className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-800 flex items-center justify-center mb-3">
                <Zap className="w-4 h-4" />
              </div>
              <CardTitle>Faster Time-to-Hire</CardTitle>
              <CardDescription>
                Employers save up to 70% of candidate screening time by filtering immediately on competency thresholds.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* 6. MINIMAL CALL TO ACTION (CTA) */}
      <section className="landing-container">
        <div className="rounded-2xl border border-neutral-200 bg-neutral-900 text-white p-10 sm:p-14 lg:p-16 text-center space-y-6">
          <div className="space-y-2 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-white tracking-tight">
              Ready to verify your skills?
            </h2>
            <p className="text-neutral-400 text-xs sm:text-sm lg:text-base">
              Join students and employers connecting on SkillBridge today.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => navigate('/register')}
              className="bg-white text-neutral-900 hover:bg-neutral-100 border-none px-6"
            >
              Register as Student
            </Button>
            <Button
              variant="ghost"
              size="md"
              onClick={() => navigate('/register')}
              className="text-neutral-300 hover:text-white hover:bg-neutral-800 px-6"
            >
              Register as Employer
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
