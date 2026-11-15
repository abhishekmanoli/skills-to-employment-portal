import React, { useState } from 'react';
import {
  Users,
  Briefcase,
  FileCheck,
  BarChart3,
} from 'lucide-react';
import { authService } from '../../services/authService';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { employerService } from '../../services/employerService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';

export const AdminDashboard: React.FC = () => {
  const { success } = useToast();
  const users = authService.getUsers();
  const jobs = jobService.getJobs();
  const applications = applicationService.getApplications();
  const [employerProfile, setEmployerProfile] = useState(() => employerService.getProfile());

  const totalStudents = users.filter((u) => u.role === 'student').length;
  const totalEmployers = users.filter((u) => u.role === 'employer').length;

  const handleToggleVerifyEmployer = () => {
    const updated = employerService.updateProfile({ verified: !employerProfile.verified });
    setEmployerProfile(updated);
    success(
      `Employer verification status: ${updated.verified ? 'Verified' : 'Unverified'}`,
      'Governance Action'
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-neutral-900">
            System Administration
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            Platform governance, user accounts audit, and partner company compliance.
          </p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Students
            </span>
            <Users className="w-4 h-4 text-neutral-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
            {totalStudents}
          </span>
          <p className="text-[11px] text-neutral-400 mt-2">Active profiles</p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Employers
            </span>
            <Briefcase className="w-4 h-4 text-neutral-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
            {totalEmployers}
          </span>
          <p className="text-[11px] text-neutral-400 mt-2">Hiring workspaces</p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Published Jobs
            </span>
            <BarChart3 className="w-4 h-4 text-neutral-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
            {jobs.length}
          </span>
          <p className="text-[11px] text-neutral-400 mt-2">Across all categories</p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500">
              Applications
            </span>
            <FileCheck className="w-4 h-4 text-neutral-400" />
          </div>
          <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 tracking-tight">
            {applications.length}
          </span>
          <p className="text-[11px] text-neutral-400 mt-2">Recruitment events</p>
        </Card>
      </div>

      {/* Employer Verification Audit */}
      <Card id="verifications">
        <CardHeader className="border-b border-neutral-100 pb-3">
          <CardTitle>Employer Verification</CardTitle>
          <p className="text-xs text-neutral-500">
            Verify organizational legitimacy before jobs are distributed.
          </p>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="p-3.5 rounded-lg border border-neutral-200 bg-neutral-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={employerProfile.logo}
                alt={employerProfile.companyName}
                className="w-10 h-10 rounded-lg object-cover border border-neutral-200"
              />
              <div>
                <h4 className="font-medium text-sm text-neutral-900">
                  {employerProfile.companyName}
                </h4>
                <p className="text-xs text-neutral-500">
                  {employerProfile.industry} • {employerProfile.website}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Badge
                variant={employerProfile.verified ? 'success' : 'warning'}
                size="xs"
                hasDot
              >
                {employerProfile.verified ? 'Verified' : 'Pending'}
              </Badge>
              <Button
                variant="secondary"
                size="xs"
                onClick={handleToggleVerifyEmployer}
              >
                {employerProfile.verified ? 'Revoke Verification' : 'Approve & Verify'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User Directory */}
      <Card id="users">
        <CardHeader className="border-b border-neutral-100 pb-3">
          <CardTitle>User Directory ({users.length})</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <Table>
            <TableHeader>
              <tr>
                <TableHead>User Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Registered</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium text-neutral-900 text-xs sm:text-sm">
                    {user.name}
                  </TableCell>
                  <TableCell className="text-xs text-neutral-500">{user.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        user.role === 'admin'
                          ? 'warning'
                          : user.role === 'employer'
                          ? 'default'
                          : 'brand'
                      }
                      size="xs"
                    >
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-neutral-400">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
