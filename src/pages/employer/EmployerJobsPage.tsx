import React, { useState } from 'react';
import {
  Plus,
  Trash2,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { employerService } from '../../services/employerService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { Job } from '../../types';

export const EmployerJobsPage: React.FC = () => {
  const { success, info } = useToast();
  const employer = employerService.getProfile();
  const [jobs, setJobs] = useState<Job[]>(() => jobService.getJobs());
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<Job['type']>('Full-time');
  const [experienceLevel, setExperienceLevel] = useState<Job['experienceLevel']>('Entry');
  const [location, setLocation] = useState('San Francisco, CA (Hybrid)');
  const [salaryRange, setSalaryRange] = useState('$90,000 - $115,000 / year');
  const [deadline, setDeadline] = useState('2026-06-30');
  const [description, setDescription] = useState('');
  const [skill1, setSkill1] = useState('React.js');
  const [prof1, setProf1] = useState(80);
  const [skill2, setSkill2] = useState('TypeScript');
  const [prof2, setProf2] = useState(75);

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const newJob = jobService.createJob({
      employerId: employer.id,
      companyName: employer.companyName,
      companyLogo: employer.logo,
      title: title.trim(),
      description: description.trim(),
      location,
      type,
      experienceLevel,
      salaryRange,
      deadline,
      status: 'active',
      requiredSkills: [
        { name: skill1, minimumProficiency: prof1 },
        { name: skill2, minimumProficiency: prof2 },
      ],
      qualifications: [
        'Degree in STEM field or equivalent practical portfolio.',
        `Proven proficiency in ${skill1} and ${skill2}.`,
      ],
      responsibilities: [
        'Build and maintain production frontend and API systems.',
        'Participate in sprint retrospectives and code reviews.',
      ],
    });

    setJobs(jobService.getJobs());
    setCreateModalOpen(false);
    setTitle('');
    setDescription('');
    success(`Published: ${newJob.title}`, 'Vacancy Live');
  };

  const handleCloseJob = (jobId: string) => {
    jobService.closeJob(jobId);
    setJobs(jobService.getJobs());
    info('Job closed.');
  };

  const handleDeleteJob = (jobId: string) => {
    jobService.deleteJob(jobId);
    setJobs(jobService.getJobs());
    success('Job removed.');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-neutral-900">
            Job Vacancies
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            Published opportunities with rule-based competency requirements.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setCreateModalOpen(true)}
          leftIcon={<Plus className="w-3.5 h-3.5" />}
        >
          Create Vacancy
        </Button>
      </div>

      {/* Jobs Table */}
      <Card>
        <CardHeader className="border-b border-neutral-100 pb-3">
          <CardTitle>Company Vacancies ({jobs.length})</CardTitle>
          <p className="text-xs text-neutral-500">
            Active listings receive student applications and calculate candidate match readiness.
          </p>
        </CardHeader>
        <CardContent className="pt-2">
          <Table>
            <TableHeader>
              <tr>
                <TableHead>Vacancy</TableHead>
                <TableHead>Type & Location</TableHead>
                <TableHead>Prerequisites</TableHead>
                <TableHead>Applicants</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {jobs.map((job) => (
                <TableRow key={job.id}>
                  <TableCell>
                    <div>
                      <p className="font-semibold text-neutral-900 text-xs sm:text-sm">{job.title}</p>
                      <p className="text-[11px] text-neutral-500">{job.salaryRange}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-xs text-neutral-600">
                    <p className="font-medium text-neutral-800">{job.type}</p>
                    <p className="text-[11px] text-neutral-400">{job.location}</p>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {job.requiredSkills.map((s) => (
                        <span
                          key={s.name}
                          className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-100 text-neutral-700 font-medium"
                        >
                          {s.name} ({s.minimumProficiency}%)
                        </span>
                      ))}
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge variant="default" size="xs">
                      {job.applicantsCount} Candidates
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant={job.status === 'active' ? 'success' : 'default'}
                      size="xs"
                      hasDot
                    >
                      {job.status === 'active' ? 'Active' : 'Closed'}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {job.status === 'active' && (
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => handleCloseJob(job.id)}
                        >
                          Close
                        </Button>
                      )}
                      <button
                        onClick={() => handleDeleteJob(job.id)}
                        className="text-neutral-400 hover:text-status-error p-1 rounded"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Job Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create Job Vacancy"
        description="Set minimum proficiency thresholds for algorithmic candidate matching."
        size="md"
      >
        <form onSubmit={handleCreateJob} className="space-y-3.5">
          <Input
            label="Job Title"
            placeholder="e.g. Junior Frontend Developer"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Type"
              options={[
                { value: 'Full-time', label: 'Full-time' },
                { value: 'Internship', label: 'Internship' },
                { value: 'Remote', label: 'Remote' },
                { value: 'Part-time', label: 'Part-time' },
              ]}
              value={type}
              onChange={(e) => setType(e.target.value as any)}
            />

            <Select
              label="Level"
              options={[
                { value: 'Entry', label: 'Entry Level' },
                { value: 'Mid', label: 'Mid Level' },
                { value: 'Senior', label: 'Senior' },
              ]}
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value as any)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. San Francisco, CA"
              required
            />
            <Input
              label="Salary Range"
              value={salaryRange}
              onChange={(e) => setSalaryRange(e.target.value)}
              placeholder="e.g. $85,000 - $105,000"
              required
            />
          </div>

          <Input
            label="Application Deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            required
          />

          <Textarea
            label="Description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Key responsibilities and technical expectations..."
            required
          />

          <div className="p-3 rounded-lg border border-neutral-200 bg-neutral-50/50 space-y-2.5">
            <h5 className="text-[11px] font-semibold uppercase text-neutral-600">
              Prerequisite Skills & Benchmark Scores
            </h5>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Input
                  label="Primary Skill"
                  value={skill1}
                  onChange={(e) => setSkill1(e.target.value)}
                />
                <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1">
                  <span>Min Proficiency:</span>
                  <span className="font-semibold text-neutral-800">{prof1}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={prof1}
                  onChange={(e) => setProf1(Number(e.target.value))}
                  className="w-full accent-neutral-900"
                />
              </div>

              <div>
                <Input
                  label="Secondary Skill"
                  value={skill2}
                  onChange={(e) => setSkill2(e.target.value)}
                />
                <div className="flex items-center justify-between text-[11px] text-neutral-500 mt-1">
                  <span>Min Proficiency:</span>
                  <span className="font-semibold text-neutral-800">{prof2}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={prof2}
                  onChange={(e) => setProf2(Number(e.target.value))}
                  className="w-full accent-neutral-900"
                />
              </div>
            </div>
          </div>

          <ModalFooter>
            <Button variant="secondary" size="xs" type="button" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="xs" type="submit">
              Publish Vacancy
            </Button>
          </ModalFooter>
        </form>
      </Modal>
    </div>
  );
};
