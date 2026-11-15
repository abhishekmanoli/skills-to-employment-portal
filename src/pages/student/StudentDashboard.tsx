import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  FileText,
  GraduationCap,
  Award,
  Clock,
  ChevronRight,
  Target,
} from 'lucide-react';
import { studentService } from '../../services/studentService';
import { applicationService } from '../../services/applicationService';
import { jobService } from '../../services/jobService';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useToast } from '../../components/ui/Toast';

export const StudentDashboard: React.FC = () => {
  const { success } = useToast();

  const profile = studentService.getProfile();
  const applications = applicationService.getApplicationsByStudent(profile.id);
  const allJobs = jobService.getJobs().filter((j) => j.status === 'active');

  const totalSkills = profile.skills.length;
  const verifiedSkills = profile.skills.filter((s) => s.verified).length;
  const totalApps = applications.length;
  const shortlistedApps = applications.filter((a) => a.status === 'Shortlisted').length;

  const scoredJobs = allJobs
    .map((job) => ({
      ...job,
      matchScore: jobService.calculateMatchScore(job, profile.skills),
    }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);

  const handleApplyQuick = (jobId: string) => {
    const job = jobService.getJobById(jobId);
    if (!job) return;
    const res = applicationService.applyToJob(job, profile);
    if (res.success) {
      success(res.message, 'Application Submitted');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Welcome Section – Minimal, Sophisticated, Spacious */}
      <div className="bg-white rounded-xl p-6 border border-neutral-200 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-semibold text-neutral-900 tracking-tight">
              Good morning, {profile.fullName.split(' ')[0]}
            </h1>
            <Badge variant="default" size="xs">
              Verified Candidate
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-xl">
            Your profile currently matches <strong>{allJobs.length} active opportunities</strong>. You have {verifiedSkills} verified technical competencies.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-shrink-0">
          <Link to="/student/gap-analysis">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Target className="w-3.5 h-3.5 text-neutral-500" />}
            >
              Skill Gap Diagnostic
            </Button>
          </Link>
          <Link to="/student/profile">
            <Button variant="primary" size="sm">
              Update Profile
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Key Metrics Grid – Clean, Neutral */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Profile Completeness
            </span>
            <Award className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
              {profile.profileCompletion}%
            </span>
            <Badge variant={profile.profileCompletion >= 80 ? 'success' : 'warning'} size="xs">
              {profile.profileCompletion >= 80 ? 'Complete' : 'Pending'}
            </Badge>
          </div>
          <div className="w-full bg-neutral-100 rounded-full h-1 mt-3 overflow-hidden">
            <div
              className="bg-neutral-900 h-full rounded-full transition-all duration-300"
              style={{ width: `${profile.profileCompletion}%` }}
            />
          </div>
        </Card>

        {/* Metric 2 */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Verified Skills
            </span>
            <GraduationCap className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
              {verifiedSkills} <span className="text-sm font-normal text-neutral-400">/ {totalSkills}</span>
            </span>
            <Badge variant="brand" size="xs">
              {Math.round((verifiedSkills / (totalSkills || 1)) * 100)}%
            </Badge>
          </div>
          <p className="text-[11px] text-neutral-400 mt-2 truncate">
            {totalSkills - verifiedSkills} self-reported
          </p>
        </Card>

        {/* Metric 3 */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Applications
            </span>
            <FileText className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
              {totalApps}
            </span>
            <Badge variant="default" size="xs">
              Active
            </Badge>
          </div>
          <p className="text-[11px] text-neutral-400 mt-2">
            Synchronized with employers
          </p>
        </Card>

        {/* Metric 4 */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Shortlisted
            </span>
            <TrendingUp className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
              {shortlistedApps}
            </span>
            <Badge variant="success" size="xs">
              Selected
            </Badge>
          </div>
          <p className="text-[11px] text-neutral-400 mt-2">
            Reviewing for interviews
          </p>
        </Card>
      </div>

      {/* 3. Main Dashboard Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recommended Jobs & Skill Progress */}
        <div className="lg:col-span-8 space-y-6">
          {/* Recommended Jobs */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-neutral-100">
              <div>
                <CardTitle>Recommended Vacancies</CardTitle>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Algorithmically scored based on your verified skills.
                </p>
              </div>
              <Link to="/student/jobs">
                <Button variant="ghost" size="xs" rightIcon={<ArrowRight className="w-3 h-3" />}>
                  View All ({allJobs.length})
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3 pt-3">
              {scoredJobs.map((job) => {
                const hasApplied = applicationService.hasStudentApplied(job.id, profile.id);

                return (
                  <div
                    key={job.id}
                    className="p-4 rounded-lg border border-neutral-200 hover:border-neutral-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-neutral-900 text-sm truncate">
                          {job.title}
                        </h4>
                        <Badge
                          variant={job.matchScore >= 85 ? 'success' : 'brand'}
                          size="xs"
                          hasDot
                        >
                          {job.matchScore}% Match
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 text-xs text-neutral-500">
                        <span className="text-neutral-800 font-medium">{job.companyName}</span>
                        <span>•</span>
                        <span>{job.location}</span>
                        <span>•</span>
                        <span>{job.salaryRange}</span>
                      </div>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {job.requiredSkills.map((req) => (
                          <span
                            key={req.name}
                            className="text-[10px] px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 font-medium"
                          >
                            {req.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:flex-col sm:items-end flex-shrink-0">
                      <Link to={`/student/gap-analysis?jobId=${job.id}`}>
                        <Button variant="secondary" size="xs">
                          Gap Diagnostic
                        </Button>
                      </Link>

                      {hasApplied ? (
                        <Badge variant="default" size="sm">
                          Applied
                        </Badge>
                      ) : (
                        <Button
                          variant="primary"
                          size="xs"
                          onClick={() => handleApplyQuick(job.id)}
                        >
                          Apply
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Skill Progress Overview */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-neutral-100">
              <div>
                <CardTitle>Skill Verification Matrix</CardTitle>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Quizzes taken to earn certified badges.
                </p>
              </div>
              <Link to="/student/assessments">
                <Button variant="secondary" size="xs" rightIcon={<ChevronRight className="w-3 h-3" />}>
                  Take Assessment
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3 pt-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {profile.skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="p-3 rounded-lg border border-neutral-200 bg-white space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-medium text-neutral-800">
                        <span>{skill.name}</span>
                        {skill.verified ? (
                          <span title="Verified">
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                          </span>
                        ) : (
                          <span className="text-[10px] text-neutral-400">
                            (Unverified)
                          </span>
                        )}
                      </div>
                      <span className="font-semibold text-neutral-900">
                        {skill.proficiency}%
                      </span>
                    </div>

                    <div className="w-full bg-neutral-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          skill.verified ? 'bg-neutral-900' : 'bg-neutral-300'
                        }`}
                        style={{ width: `${skill.proficiency}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-neutral-400">
                      <span>{skill.category}</span>
                      {skill.lastAssessed && <span>Verified {skill.lastAssessed}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Actions, Recent Applications & Notifications */}
        <div className="lg:col-span-4 space-y-6">
          {/* Diagnostic Action Card */}
          <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/70 space-y-2.5">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-neutral-700" />
              <h4 className="font-semibold text-neutral-900 text-xs sm:text-sm">
                Target Role Diagnostics
              </h4>
            </div>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Identify skill deficits between your profile and target engineering positions.
            </p>
            <Link to="/student/gap-analysis" className="block pt-1">
              <Button variant="secondary" size="xs" className="w-full justify-center">
                Launch Diagnostic Tool
              </Button>
            </Link>
          </div>

          {/* Recent Applications Feed */}
          <Card>
            <CardHeader className="pb-2 border-b border-neutral-100">
              <CardTitle>Recent Applications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-3">
              {applications.length === 0 ? (
                <p className="text-xs text-neutral-400 text-center py-4">
                  No applications submitted yet.
                </p>
              ) : (
                applications.slice(0, 3).map((app) => (
                  <div
                    key={app.id}
                    className="p-2.5 rounded-lg border border-neutral-100 bg-neutral-50/50 flex items-start justify-between gap-2.5 text-xs"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-medium text-neutral-900 truncate">{app.jobTitle}</p>
                      <p className="text-neutral-500 text-[11px]">{app.companyName}</p>
                    </div>
                    <Badge
                      variant={
                        app.status === 'Shortlisted'
                          ? 'success'
                          : app.status === 'Under Review'
                          ? 'warning'
                          : 'default'
                      }
                      size="xs"
                    >
                      {app.status}
                    </Badge>
                  </div>
                ))
              )}

              <Link to="/student/applications" className="block pt-1">
                <Button variant="ghost" size="xs" className="w-full justify-center text-neutral-500">
                  View All ({applications.length})
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Notifications Card */}
          <Card>
            <CardHeader className="pb-2 border-b border-neutral-100">
              <CardTitle>Notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-3 text-xs">
              <div className="flex items-start gap-2 pb-2 border-b border-neutral-100">
                <Clock className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-neutral-800">TechCorp shortlisted your application</p>
                  <p className="text-neutral-400 text-[10px]">2 days ago • Frontend Engineer</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Award className="w-3.5 h-3.5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-neutral-800">React.js Assessment Passed (92%)</p>
                  <p className="text-neutral-400 text-[10px]">5 days ago • Skill badge awarded</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
