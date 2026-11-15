import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Users,
  CheckCircle2,
  Clock,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { employerService } from '../../services/employerService';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { useToast } from '../../components/ui/Toast';

export const EmployerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { success } = useToast();

  const profile = employerService.getProfile();
  const jobs = jobService.getJobs();
  const activeJobs = jobs.filter((j) => j.status === 'active');
  const applications = applicationService.getApplications();

  const totalApplicants = applications.length;
  const shortlistedCount = applications.filter((a) => a.status === 'Shortlisted').length;
  const pendingCount = applications.filter((a) => a.status === 'Applied' || a.status === 'Under Review').length;

  const handleShortlistQuick = (appId: string, studentName: string) => {
    applicationService.updateApplicationStatus(appId, 'Shortlisted', 'Shortlisted from Dashboard');
    success(`Shortlisted ${studentName}.`, 'Candidate Shortlisted');
    navigate('/employer/dashboard');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Recruiter Welcome – Minimalist & Professional */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-semibold text-neutral-900 tracking-tight">
              {profile.companyName}
            </h1>
            <Badge variant="success" size="xs" hasDot>
              Verified Employer
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-xl">
            Talent acquisition workspace. Review pre-assessed candidates with objective competency scores.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-shrink-0">
          <Link to="/employer/jobs">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Post Vacancy
            </Button>
          </Link>
          <Link to="/employer/company">
            <Button variant="secondary" size="sm">
              Company Profile
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Active Vacancies
            </span>
            <Briefcase className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
              {activeJobs.length}
            </span>
            <Badge variant="default" size="xs">
              Live
            </Badge>
          </div>
          <p className="text-[11px] text-neutral-400 mt-2">
            {jobs.length - activeJobs.length} closed
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Total Applicants
            </span>
            <Users className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
              {totalApplicants}
            </span>
            <Badge variant="brand" size="xs">
              Total
            </Badge>
          </div>
          <p className="text-[11px] text-neutral-400 mt-2">
            Pre-assessed across tracks
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Shortlisted
            </span>
            <CheckCircle2 className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
              {shortlistedCount}
            </span>
            <Badge variant="success" size="xs">
              Qualified
            </Badge>
          </div>
          <p className="text-[11px] text-neutral-400 mt-2">
            Interview-ready candidates
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Pending Decisions
            </span>
            <Clock className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
              {pendingCount}
            </span>
            <Badge variant="warning" size="xs">
              Action
            </Badge>
          </div>
          <p className="text-[11px] text-neutral-400 mt-2">
            Awaiting status decision
          </p>
        </Card>
      </div>

      {/* 3. Recent Applicants Pipeline Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-neutral-100">
          <div>
            <CardTitle>Recent Candidate Submissions</CardTitle>
            <p className="text-xs text-neutral-500 mt-0.5">
              Applications ranked by verified match readiness score.
            </p>
          </div>
          <Link to="/employer/candidates">
            <Button variant="ghost" size="xs" rightIcon={<ArrowRight className="w-3 h-3" />}>
              Full Pipeline ({applications.length})
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="pt-2">
          {applications.length === 0 ? (
            <p className="text-xs text-neutral-400 py-6 text-center">No applications received yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <tr>
                  <TableHead>Candidate</TableHead>
                  <TableHead>Applied Role</TableHead>
                  <TableHead>Match Readiness</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {applications.slice(0, 5).map((app) => (
                  <TableRow key={app.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={app.studentName} src={app.studentAvatar} size="sm" />
                        <div>
                          <p className="font-medium text-neutral-900 text-xs sm:text-sm">
                            {app.studentName}
                          </p>
                          <p className="text-[11px] text-neutral-400">{app.studentEmail}</p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="text-xs text-neutral-700">
                      {app.jobTitle}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-14 bg-neutral-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-neutral-900 h-full rounded-full"
                            style={{ width: `${app.matchScore}%` }}
                          />
                        </div>
                        <span className="font-semibold text-xs text-neutral-900">
                          {app.matchScore}%
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          app.status === 'Shortlisted'
                            ? 'success'
                            : app.status === 'Under Review'
                            ? 'warning'
                            : 'default'
                        }
                        size="xs"
                        hasDot
                      >
                        {app.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-xs text-neutral-400">
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </TableCell>

                    <TableCell className="text-right">
                      {app.status !== 'Shortlisted' ? (
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => handleShortlistQuick(app.id, app.studentName)}
                        >
                          Shortlist
                        </Button>
                      ) : (
                        <Link to="/employer/candidates">
                          <Button variant="ghost" size="xs">
                            Manage
                          </Button>
                        </Link>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
