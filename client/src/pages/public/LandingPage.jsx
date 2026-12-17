import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, TrendingUp, Handshake, GraduationCap, Target, BarChart3, ShieldCheck, BookOpen, Zap, } from 'lucide-react';
import { RoleScroll } from '../../components/landing/RoleScroll';
export const LandingPage = () => {
    const navigate = useNavigate();
    const [selectedRole, setSelectedRole] = useState('frontend');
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
    const steps = [
        { icon: GraduationCap, title: 'Profile & Skill Audit', text: 'Document your coursework, technical skills, projects, and career interests.' },
        { icon: BookOpen, title: 'Rule-Based Assessment', text: 'Take objective quizzes with instant scoring. Real skill levels are certified without bias.' },
        { icon: BarChart3, title: 'Automated Gap Analysis', text: 'Compare your scores against job blueprints. Uncover exact deficiencies and learning steps.' },
        { icon: Handshake, title: 'Precision Employment', text: 'Apply with verified credentials. Employers review validated scores and fast-track interviews.' },
    ];
    const stats = [
        ['92.4%', 'Placement Readiness', 'Across verified candidates'],
        ['3.5x', 'Faster Shortlisting', 'Zero resume keyword spam'],
        ['12,500+', 'Assessed Students', 'From partner STEM institutes'],
        ['480+', 'Partner Employers', 'Actively hiring certified talent'],
    ];
    const studentPoints = [
        ['Objective Skill Badges', 'Standardized test scoring replaces keyword inflation on resumes.'],
        ['Transparent Gap Engine', 'Clear visibility into why you match or miss job criteria.'],
        ['Synchronized Tracking', 'Real-time status updates directly from employer review desks.'],
    ];
    const employerPoints = [
        ['Pre-Screened Proficiencies', 'Evaluate scores in React, TypeScript, Python, or SQL upfront.'],
        ['Match Percentage Ranking', 'Focus recruiter attention on candidates scoring 80%+.'],
        ['Pipeline Board', 'Shortlist, interview, and manage decisions in a unified workspace.'],
    ];
    const benefits = [
        { icon: ShieldCheck, title: 'Zero Resume Exaggeration', text: 'Skills are validated through quizzes, preventing inflated claims and establishing recruiter trust.' },
        { icon: Target, title: 'Actionable Career Clarity', text: 'Students do not just get rejections; they receive specific diagnostic breakdowns of what to study.' },
        { icon: Zap, title: 'Faster Time-to-Hire', text: 'Employers save up to 70% of candidate screening time by filtering immediately on competency thresholds.' },
    ];
    const Checks = ({ items }) => (<ul className="space-y-4">
      {items.map(([title, text]) => (<li key={title} className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5"/>
          <p className="text-neutral-600 leading-relaxed"><strong className="text-neutral-900 font-bold">{title}:</strong> {text}</p>
        </li>))}
    </ul>);
    return (<div className="space-y-28 lg:space-y-36 pb-24">
      {/* 1. HERO: centred headline, then a wide diagnostic "window" */}
      <section className="landing-container pt-12 sm:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] xl:gap-16">
        <div className="text-center lg:text-left">
        <div className="inline-flex items-center gap-2 rounded-full ring-1 ring-orange-300/60 bg-white/70 px-4 py-1.5 text-sm font-semibold text-orange-700">
          <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"/>
          Skills-to-Employment Platform
        </div>
        <h1 className="mt-7 max-w-2xl mx-auto lg:mx-0 text-5xl sm:text-6xl lg:text-5xl xl:text-6xl font-extrabold tracking-tight leading-[1.04] text-neutral-900">
          Bridge the gap from <span className="text-ember">learning</span> to <span className="text-ember">employment.</span>
        </h1>
        <p className="mt-6 max-w-xl mx-auto lg:mx-0 text-lg sm:text-xl leading-relaxed text-neutral-600">
          An intelligent platform where students diagnose skill gaps, verify technical proficiencies, and connect directly to relevant job opportunities, while employers recruit certified talent.
        </p>
        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
          <button type="button" onClick={() => navigate('/register')} className="btn-ember">
            Get Started as Student <ArrowRight className="w-5 h-5"/>
          </button>
          <button type="button" onClick={() => navigate('/register')} className="btn-ghost-dark">
            Hire Certified Talent
          </button>
        </div>

        </div>

        {/* Diagnostic window */}
        <div id="gap-analysis" className="glass-light relative w-full rounded-[28px] p-5 sm:p-7 text-left scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-black/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-orange-500/20 text-orange-700 flex items-center justify-center"><Target className="w-5 h-5"/></div>
              <div>
                <h4 className="font-bold text-neutral-900 leading-tight">Skill Gap Diagnostic</h4>
                <p className="text-sm text-neutral-500">Role Blueprint: {currentBlueprint.title}</p>
              </div>
            </div>
            <div className="flex rounded-full bg-white/70 p-1 gap-1">
              {[['frontend', 'Frontend'], ['data', 'Data Eng'], ['cloud', 'Cloud DevOps']].map(([key, label]) => (<button key={key} type="button" onClick={() => setSelectedRole(key)} className={`w-28 py-1.5 rounded-full text-sm font-bold text-center transition-all ${selectedRole === key ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:text-neutral-900'}`}>{label}</button>))}
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-[0.8fr_1.2fr] lg:grid-cols-1 xl:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-3xl bg-gradient-to-br from-orange-500/25 to-orange-500/5 ring-1 ring-orange-400/25 p-6 flex flex-col justify-between gap-6">
              <span className="text-sm font-semibold text-neutral-600">Placement Match Readiness</span>
              <div>
                <div className="text-6xl font-extrabold text-neutral-900 tracking-tight">{currentBlueprint.matchScore}%</div>
                <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-green-700"><TrendingUp className="w-4 h-4"/> High Qualified Tier</span>
              </div>
              <div className="flex gap-3 rounded-2xl bg-white/70 p-4 text-sm leading-relaxed text-neutral-700 h-[8.5rem] overflow-hidden">
                <Zap className="w-5 h-5 text-orange-700 flex-shrink-0 mt-0.5"/>
                <p><strong className="text-neutral-900">Curated Next Step:</strong> {currentBlueprint.recommendation}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-neutral-500">
                <span>Requirement Comparison</span><span>Student / Required</span>
              </div>
              {currentBlueprint.requiredSkills.map((skill) => (<div key={skill.name} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-neutral-900 flex items-center gap-2">
                      {skill.name}
                      {skill.status === 'verified' ? <CheckCircle2 className="w-4 h-4 text-green-600"/> : <span className="text-xs font-bold text-amber-700">(Deficit)</span>}
                    </span>
                    <span className="font-mono text-xs text-neutral-500">{skill.studentLevel}% / {skill.requiredLevel}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-neutral-900/10 overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${skill.status === 'verified' ? 'bg-gradient-to-r from-orange-500 to-amber-300' : 'bg-gradient-to-r from-amber-500 to-amber-300/70'}`} style={{ width: `${skill.studentLevel}%` }}/>
                  </div>
                </div>))}
            </div>
          </div>
        </div>
              </div>
      </section>

      {/* 2. METRICS */}
      <section id="metrics" className="landing-container">
        <div className="glass-light rounded-[28px] grid grid-cols-2 lg:grid-cols-4 divide-black/10 lg:divide-x">
          {stats.map(([value, label, hint]) => (<div key={label} className="p-8 text-center space-y-1.5">
              <h3 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-ember">{value}</h3>
              <p className="font-bold text-neutral-900">{label}</p>
              <p className="text-sm text-neutral-500">{hint}</p>
            </div>))}
        </div>
      </section>

      {/* 3. HOW IT WORKS: timeline */}
      <section id="how-it-works" className="landing-container scroll-mt-28">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Workflow</span>
          <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900">How SkillBridge Works</h2>
          <p className="text-lg text-neutral-600">A structured rule-based process linking academic education directly to verified employment.</p>
        </div>
        <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div aria-hidden="true" className="hidden lg:block absolute left-[12%] right-[12%] top-7 h-px bg-gradient-to-r from-transparent via-orange-400/70 to-transparent"/>
          {steps.map(({ icon: Icon, title, text }, i) => (<div key={title} className="relative text-center px-2">
              <div className="relative mx-auto w-14 h-14 rounded-full bg-gradient-to-br from-orange-500 to-amber-400 text-neutral-900 flex items-center justify-center shadow-[0_10px_30px_-8px_rgba(255,106,31,.7)]">
                <Icon className="w-6 h-6"/>
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white ring-1 ring-orange-400/70 text-[11px] font-extrabold text-orange-700 flex items-center justify-center">{i + 1}</span>
              </div>
              <h4 className="mt-5 text-lg font-bold text-neutral-900">{title}</h4>
              <p className="mt-2 text-neutral-600 leading-relaxed">{text}</p>
            </div>))}
        </div>
      </section>

      {/* 3b. SCROLL-LOCKED ROLE SHOWCASE */}
      <RoleScroll />

      {/* 4. STUDENTS / EMPLOYERS */}
      <section id="student-features" className="landing-container scroll-mt-28">
        <div className="grid gap-6 lg:grid-cols-2">
          <div id="students-card" className="relative overflow-hidden rounded-[28px] p-8 sm:p-10 space-y-6 scroll-mt-28 bg-gradient-to-br from-orange-500 via-orange-600 to-red-600 text-white">
            <div aria-hidden="true" className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-amber-300/30 blur-3xl"/>
            <div className="relative space-y-3">
              <span className="inline-block rounded-full bg-black/25 px-3 py-1 text-xs font-bold uppercase tracking-wider">For Students</span>
              <h3 className="text-3xl font-extrabold tracking-tight text-white">Turn Learning into Verified Employability</h3>
              <p className="text-white/85 text-lg">Objective competency proofs to distinguish your capabilities.</p>
            </div>
            <ul className="relative space-y-4">
              {studentPoints.map(([title, text]) => (<li key={title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5"/>
                  <p className="leading-relaxed text-white/90"><strong className="text-white font-bold">{title}:</strong> {text}</p>
                </li>))}
            </ul>
            <button type="button" onClick={() => navigate('/register')} className="relative inline-flex items-center gap-2 rounded-full bg-[#0A0706] px-6 py-3 font-bold text-white hover:bg-black transition-colors">
              Create Student Account <ArrowRight className="w-4 h-4"/>
            </button>
          </div>

          <div id="employer-features" className="glass-light rounded-[28px] p-8 sm:p-10 space-y-6 scroll-mt-28">
            <div className="space-y-3">
              <span className="inline-block rounded-full bg-neutral-900/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-700">For Employers</span>
              <h3 className="text-3xl font-extrabold tracking-tight text-neutral-900">Recruit Pre-Assessed Candidates</h3>
              <p className="text-neutral-600 text-lg">Shortlist candidates with pre-validated proficiency scores.</p>
            </div>
            <Checks items={employerPoints}/>
            <button type="button" onClick={() => navigate('/register')} className="btn-ember">
              Post Vacancies <ArrowRight className="w-4 h-4"/>
            </button>
          </div>
        </div>
      </section>

      {/* 5. BENEFITS */}
      <section id="benefits" className="landing-container">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Core Advantages</span>
          <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900">Why Competency-First Matching Wins</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {benefits.map(({ icon: Icon, title, text }) => (<div key={title} className="glass-light rounded-[24px] p-7 transition-transform hover:-translate-y-1">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-neutral-900 flex items-center justify-center mb-5"><Icon className="w-6 h-6"/></div>
              <h4 className="text-xl font-bold text-neutral-900">{title}</h4>
              <p className="mt-2 text-neutral-600 leading-relaxed">{text}</p>
            </div>))}
        </div>
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="landing-container">
        <div className="relative overflow-hidden rounded-[32px] gradient-orange grain text-white p-10 sm:p-16 lg:p-20 text-center space-y-8">
          <div className="relative z-10 space-y-3 max-w-2xl mx-auto">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight !text-white">Ready to verify your skills?</h2>
            <p className="text-xl !text-white/90">Join students and employers connecting on SkillBridge today.</p>
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button type="button" onClick={() => navigate('/register')} className="inline-flex items-center gap-2 rounded-full bg-[#0A0706] px-8 py-4 text-lg font-bold text-white hover:bg-black transition-colors">
              Register as Student <ArrowRight className="w-5 h-5"/>
            </button>
            <button type="button" onClick={() => navigate('/register')} className="inline-flex items-center rounded-full px-8 py-4 text-lg font-bold text-white ring-2 ring-white/70 hover:bg-white/15 transition-colors">
              Register as Employer
            </button>
          </div>
        </div>
      </section>
    </div>);
};
