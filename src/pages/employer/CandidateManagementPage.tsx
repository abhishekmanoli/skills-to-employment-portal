import React, { useState } from 'react';
import {
  Search,
} from 'lucide-react';
import { applicationService } from '../../services/applicationService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { Application, ApplicationStatus } from '../../types';

export const CandidateManagementPage: React.FC = () => {
  const { success } = useToast();
  const [applications, setApplications] = useState<Application[]>(() =>
    applicationService.getApplications()
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [minMatchScore, setMinMatchScore] = useState<number>(0);
  const [selectedAppForDetail, setSelectedAppForDetail] = useState<Application | null>(null);

  const refreshApps = () => {
    setApplications(applicationService.getApplications());
  };

  const handleUpdateStatus = (appId: string, newStatus: ApplicationStatus, studentName: string) => {
    const updated = applicationService.updateApplicationStatus(
      appId,
      newStatus,
      `Updated to ${newStatus} by Hiring Team on ${new Date().toLocaleDateString()}`
    );
    refreshApps();
    if (selectedAppForDetail && selectedAppForDetail.id === appId) {
      setSelectedAppForDetail(updated || null);
    }
    success(`Updated ${studentName} to ${newStatus}.`, 'Status Synchronized');
  };

  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.studentEmail.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    const matchesScore = app.matchScore >= minMatchScore;

    return matchesSearch && matchesStatus && matchesScore;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-neutral-900">
            Candidate Pipeline
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            Review applicant readiness scores. Decisions update the student dashboard in real time.
          </p>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white p-3 rounded-lg border border-neutral-200 shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search candidate or job role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-neutral-50 border border-neutral-200 rounded-md pl-9 pr-3 py-1.5 text-xs sm:text-sm focus:outline-none focus:border-neutral-900 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-neutral-200 rounded-md px-2.5 py-1.5 text-xs text-neutral-700 focus:outline-none"
          >
            <option value="All">All Statuses ({applications.length})</option>
            <option value="Applied">Applied</option>
            <option value="Under Review">Under Review</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Interview Scheduled">Interview Scheduled</option>
            <option value="Selected">Selected</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={minMatchScore}
            onChange={(e) => setMinMatchScore(Number(e.target.value))}
            className="bg-white border border-neutral-200 rounded-md px-2.5 py-1.5 text-xs text-neutral-700 focus:outline-none"
          >
            <option value={0}>All Scores</option>
            <option value={80}>Top Tier (80%+)</option>
            <option value={90}>Exceptional (90%+)</option>
          </select>
        </div>
      </div>

      {/* Candidate Pipeline Table */}
      <Card>
        <CardHeader className="border-b border-neutral-100 pb-3">
          <CardTitle>Applications ({filteredApps.length})</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          {filteredApps.length === 0 ? (
            <p className="text-xs text-neutral-400 py-8 text-center">
              No candidates match your current filter criteria.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <tr>
                  <TableHead>Candidate</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Readiness</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {filteredApps.map((app) => (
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
                            : app.status === 'Interview Scheduled'
                            ? 'accent'
                            : app.status === 'Selected'
                            ? 'success'
                            : app.status === 'Rejected'
                            ? 'danger'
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
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => setSelectedAppForDetail(app)}
                        >
                          Review
                        </Button>

                        {app.status !== 'Shortlisted' && (
                          <Button
                            variant="primary"
                            size="xs"
                            onClick={() => handleUpdateStatus(app.id, 'Shortlisted', app.studentName)}
                          >
                            Shortlist
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Candidate Evaluation Modal */}
      {selectedAppForDetail && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedAppForDetail(null)}
          title={`Candidate: ${selectedAppForDetail.studentName}`}
          description={`${selectedAppForDetail.jobTitle} • Score: ${selectedAppForDetail.matchScore}%`}
          size="md"
        >
          <div className="space-y-4">
            <div className="p-3.5 rounded-lg bg-neutral-50 border border-neutral-200 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-neutral-400">Current Status</span>
                <div className="mt-0.5">
                  <Badge variant="default" size="sm" hasDot>
                    {selectedAppForDetail.status}
                  </Badge>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] text-neutral-400">Match Readiness</span>
                <p className="text-xl font-bold text-neutral-900">
                  {selectedAppForDetail.matchScore}%
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-neutral-700 block">
                Update Status (Synchronized with student dashboard)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                <Button
                  size="xs"
                  variant={selectedAppForDetail.status === 'Under Review' ? 'primary' : 'secondary'}
                  onClick={() => handleUpdateStatus(selectedAppForDetail.id, 'Under Review', selectedAppForDetail.studentName)}
                >
                  Reviewing
                </Button>
                <Button
                  size="xs"
                  variant={selectedAppForDetail.status === 'Shortlisted' ? 'success' : 'secondary'}
                  onClick={() => handleUpdateStatus(selectedAppForDetail.id, 'Shortlisted', selectedAppForDetail.studentName)}
                >
                  Shortlist
                </Button>
                <Button
                  size="xs"
                  variant={selectedAppForDetail.status === 'Interview Scheduled' ? 'accent' : 'secondary'}
                  onClick={() => handleUpdateStatus(selectedAppForDetail.id, 'Interview Scheduled', selectedAppForDetail.studentName)}
                >
                  Interview
                </Button>
                <Button
                  size="xs"
                  variant={selectedAppForDetail.status === 'Rejected' ? 'danger' : 'secondary'}
                  onClick={() => handleUpdateStatus(selectedAppForDetail.id, 'Rejected', selectedAppForDetail.studentName)}
                >
                  Reject
                </Button>
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-neutral-100">
              <h4 className="text-xs font-semibold text-neutral-800">
                Verified Candidate Scores
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded border border-neutral-200 bg-white flex items-center justify-between">
                  <span className="font-medium text-neutral-800">React.js</span>
                  <Badge variant="success" size="xs">92%</Badge>
                </div>
                <div className="p-2 rounded border border-neutral-200 bg-white flex items-center justify-between">
                  <span className="font-medium text-neutral-800">TypeScript</span>
                  <Badge variant="success" size="xs">86%</Badge>
                </div>
                <div className="p-2 rounded border border-neutral-200 bg-white flex items-center justify-between">
                  <span className="font-medium text-neutral-800">Tailwind CSS</span>
                  <Badge variant="success" size="xs">90%</Badge>
                </div>
                <div className="p-2 rounded border border-neutral-200 bg-white flex items-center justify-between">
                  <span className="font-medium text-neutral-800">Node.js</span>
                  <Badge variant="brand" size="xs">78%</Badge>
                </div>
              </div>
            </div>
          </div>

          <ModalFooter>
            <Button variant="secondary" size="xs" onClick={() => setSelectedAppForDetail(null)}>
              Close
            </Button>
          </ModalFooter>
        </Modal>
      )}
    </div>
  );
};
