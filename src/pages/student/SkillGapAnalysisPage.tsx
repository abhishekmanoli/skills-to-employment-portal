import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import { studentService } from '../../services/studentService';
import { jobService } from '../../services/jobService';
import { skillService } from '../../services/skillService';
import { applicationService } from '../../services/applicationService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

export const SkillGapAnalysisPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { success } = useToast();

  const profile = studentService.getProfile();
  const jobs = jobService.getJobs().filter((j) => j.status === 'active');

  const initialJobId = searchParams.get('jobId') || (jobs[0] ? jobs[0].id : '');
  const [selectedJobId, setSelectedJobId] = useState(initialJobId);

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || jobs[0];

  const analysis = selectedJob
    ? skillService.analyzeSkillGap(selectedJob, profile.skills)
    : null;

  const hasApplied = selectedJob
    ? applicationService.hasStudentApplied(selectedJob.id, profile.id)
    : false;

  const handleApply = () => {
    if (!selectedJob) return;
    const res = applicationService.applyToJob(selectedJob, profile);
    if (res.success) {
      success(res.message, 'Application Submitted');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-neutral-900">
            Skill Gap Diagnostic
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-xl">
            Compare verified proficiencies against prerequisites of target job roles to detect deficiencies.
          </p>
        </div>

        {/* Job Selector Dropdown */}
        <div className="min-w-[260px]">
          <label className="text-xs font-medium text-neutral-700 block mb-1">
            Target Job Vacancy
          </label>
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="w-full bg-white border border-neutral-200 rounded-lg p-2 text-xs font-medium text-neutral-900 focus:outline-none focus:border-neutral-900"
          >
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} – {job.companyName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {analysis && selectedJob ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Overall Readiness & Detailed Competency Bars */}
          <div className="lg:col-span-8 space-y-6">
            {/* Score Summary Card */}
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div>
                  <span className="text-xs font-medium text-neutral-500">
                    Match Readiness
                  </span>
                  <div className="flex items-baseline gap-2.5 mt-1">
                    <span className="text-4xl font-bold text-neutral-900">
                      {analysis.overallMatchScore}%
                    </span>
                    <Badge
                      variant={
                        analysis.readinessLevel === 'High'
                          ? 'success'
                          : analysis.readinessLevel === 'Moderate'
                          ? 'warning'
                          : 'danger'
                      }
                      size="sm"
                      hasDot
                    >
                      {analysis.readinessLevel} Readiness
                    </Badge>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1.5">
                    Role: <strong className="text-neutral-800">{selectedJob.title}</strong> ({selectedJob.companyName})
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  {hasApplied ? (
                    <Badge variant="default" size="sm">
                      Applied
                    </Badge>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleApply}
                      rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                    >
                      Apply for Vacancy
                    </Button>
                  )}
                  <Link to="/student/assessments">
                    <Button variant="secondary" size="xs" className="w-full justify-center">
                      Take Assessments
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>

            {/* Detailed Skills Comparison */}
            <Card>
              <CardHeader className="border-b border-neutral-100 pb-3">
                <CardTitle>Skill Breakdown</CardTitle>
                <p className="text-xs text-neutral-500">
                  Prerequisites compared against your verified level.
                </p>
              </CardHeader>
              <CardContent className="space-y-3 pt-2">
                {analysis.skillsComparison.map((item) => (
                  <div
                    key={item.skillName}
                    className="p-3.5 rounded-lg border border-neutral-200 bg-white space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        {item.status === 'met' && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-600 flex-shrink-0" />
                        )}
                        {item.status === 'gap' && (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                        )}
                        {item.status === 'missing' && (
                          <XCircle className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                        )}

                        <span className="font-medium text-neutral-900">
                          {item.skillName}
                        </span>

                        <Badge
                          variant={
                            item.status === 'met'
                              ? 'success'
                              : item.status === 'gap'
                              ? 'warning'
                              : 'danger'
                          }
                          size="xs"
                        >
                          {item.status === 'met'
                            ? 'Met'
                            : item.status === 'gap'
                            ? `-${item.gapAmount}%`
                            : 'Missing'}
                        </Badge>
                      </div>

                      <div className="text-xs font-mono text-neutral-500">
                        {item.studentScore}% <span className="text-neutral-400">/ {item.requiredScore}%</span>
                      </div>
                    </div>

                    <div className="w-full bg-neutral-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          item.status === 'met' ? 'bg-green-600' : 'bg-amber-600'
                        }`}
                        style={{ width: `${item.studentScore}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Curated Learning Pathways */}
          <div className="lg:col-span-4 space-y-4">
            <Card>
              <CardHeader className="border-b border-neutral-100 pb-3">
                <CardTitle>Recommended Learning</CardTitle>
                <p className="text-xs text-neutral-500">Modules to close detected skill deficits.</p>
              </CardHeader>
              <CardContent className="space-y-2.5 pt-2">
                {analysis.recommendedLearning.map((course, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-neutral-200 bg-neutral-50/50 space-y-1.5"
                  >
                    <h4 className="font-medium text-xs text-neutral-900 leading-snug">
                      {course.title}
                    </h4>

                    <p className="text-[11px] text-neutral-500">
                      {course.provider} • {course.duration}
                    </p>

                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {course.skillsCovered.map((s) => (
                        <span
                          key={s}
                          className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-200/60 text-neutral-700 font-medium"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
};
