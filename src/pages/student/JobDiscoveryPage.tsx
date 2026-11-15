import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Bookmark,
  BookmarkCheck,
  Building2,
  MapPin,
  Clock,
  Target,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { studentService } from '../../services/studentService';
import { applicationService } from '../../services/applicationService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Job } from '../../types';

export const JobDiscoveryPage: React.FC = () => {
  const { success, info } = useToast();
  const profile = studentService.getProfile();
  const allJobs = jobService.getJobs().filter((j) => j.status === 'active');

  const [savedJobIds, setSavedJobIds] = useState<string[]>(() => jobService.getSavedJobIds());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'match' | 'date'>('match');
  const [selectedJobForModal, setSelectedJobForModal] = useState<Job | null>(null);

  const toggleSave = (jobId: string) => {
    const isSaved = jobService.toggleSaveJob(jobId);
    setSavedJobIds(jobService.getSavedJobIds());
    if (isSaved) success('Job saved.');
    else info('Job removed from saved.');
  };

  const handleApply = (job: Job) => {
    const res = applicationService.applyToJob(job, profile);
    if (res.success) {
      success(res.message, 'Application Submitted');
      if (selectedJobForModal) setSelectedJobForModal(null);
    } else {
      info(res.message);
    }
  };

  const processedJobs = allJobs
    .map((job) => ({
      ...job,
      matchScore: jobService.calculateMatchScore(job, profile.skills),
    }))
    .filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.requiredSkills.some((s) => s.name.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesType = selectedType === 'All' || job.type === selectedType;

      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      if (sortBy === 'match') return b.matchScore - a.matchScore;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-neutral-900">
            Job & Internship Opportunities
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            Verified opportunities ranked by competency alignment to your profile.
          </p>
        </div>

        <Link to="/student/applications">
          <Button variant="secondary" size="sm">
            My Applications ({applicationService.getApplicationsByStudent(profile.id).length})
          </Button>
        </Link>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-3 rounded-lg border border-neutral-200 shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search role, company, or skill..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-neutral-50 border border-neutral-200 rounded-md pl-9 pr-3 py-1.5 text-xs sm:text-sm focus:outline-none focus:border-neutral-900 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-white border border-neutral-200 rounded-md px-2.5 py-1.5 text-xs text-neutral-700 focus:outline-none"
          >
            <option value="All">All Types</option>
            <option value="Internship">Internship</option>
            <option value="Full-time">Full-time</option>
            <option value="Remote">Remote</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-white border border-neutral-200 rounded-md px-2.5 py-1.5 text-xs text-neutral-700 focus:outline-none"
          >
            <option value="match">Match Score</option>
            <option value="date">Most Recent</option>
          </select>
        </div>
      </div>

      {/* Jobs Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-neutral-500">
          <span>{processedJobs.length} vacancies available</span>
        </div>

        {processedJobs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-neutral-200">
            <Building2 className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
            <h4 className="font-semibold text-neutral-800 text-sm">No vacancies match your criteria</h4>
            <p className="text-xs text-neutral-500 mt-0.5">Try adjusting filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {processedJobs.map((job) => {
              const isSaved = savedJobIds.includes(job.id);
              const hasApplied = applicationService.hasStudentApplied(job.id, profile.id);

              return (
                <Card
                  key={job.id}
                  className="p-4 hover:border-neutral-300 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={job.companyLogo}
                          alt={job.companyName}
                          className="w-9 h-9 rounded-lg object-cover border border-neutral-200"
                        />
                        <div>
                          <p className="text-[11px] text-neutral-500 font-medium">
                            {job.companyName}
                          </p>
                          <h4 className="text-sm font-semibold text-neutral-900 leading-snug">
                            {job.title}
                          </h4>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <Badge
                          variant={job.matchScore >= 85 ? 'success' : 'brand'}
                          size="xs"
                          hasDot
                        >
                          {job.matchScore}% Match
                        </Badge>
                        <button
                          type="button"
                          onClick={() => toggleSave(job.id)}
                          className="p-1 rounded text-neutral-400 hover:text-neutral-700 transition-colors"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-3.5 h-3.5 text-neutral-900" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 text-xs text-neutral-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-neutral-400" /> {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-neutral-400" /> {job.type}
                      </span>
                      <span className="text-neutral-800 font-medium">{job.salaryRange}</span>
                    </div>

                    <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                      {job.description}
                    </p>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {job.requiredSkills.map((req) => (
                        <span
                          key={req.name}
                          className="text-[10px] px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 font-medium"
                        >
                          {req.name} ({req.minimumProficiency}%)
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => setSelectedJobForModal(job)}
                      >
                        Details
                      </Button>
                      <Link to={`/student/gap-analysis?jobId=${job.id}`}>
                        <Button
                          variant="ghost"
                          size="xs"
                          leftIcon={<Target className="w-3 h-3 text-neutral-500" />}
                        >
                          Diagnostic
                        </Button>
                      </Link>
                    </div>

                    {hasApplied ? (
                      <Badge variant="default" size="xs">
                        Applied
                      </Badge>
                    ) : (
                      <Button
                        variant="primary"
                        size="xs"
                        onClick={() => handleApply(job)}
                      >
                        Apply
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Job Details Modal */}
      {selectedJobForModal && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedJobForModal(null)}
          title={selectedJobForModal.title}
          description={`${selectedJobForModal.companyName} • ${selectedJobForModal.location}`}
          size="md"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="brand">{selectedJobForModal.type}</Badge>
              <Badge variant="outline">{selectedJobForModal.experienceLevel}</Badge>
              <span className="font-medium text-neutral-800 py-0.5">{selectedJobForModal.salaryRange}</span>
              <span className="text-neutral-400 ml-auto">Deadline: {selectedJobForModal.deadline}</span>
            </div>

            <div>
              <h4 className="font-semibold text-xs text-neutral-900 mb-1">
                Overview
              </h4>
              <p className="text-xs text-neutral-600 leading-relaxed">
                {selectedJobForModal.description}
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-xs text-neutral-900 mb-1">
                Qualifications
              </h4>
              <ul className="space-y-1 text-xs text-neutral-600 list-disc list-inside">
                {selectedJobForModal.qualifications.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-xs text-neutral-900 mb-1">
                Responsibilities
              </h4>
              <ul className="space-y-1 text-xs text-neutral-600 list-disc list-inside">
                {selectedJobForModal.responsibilities.map((r, idx) => (
                  <li key={idx}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          <ModalFooter>
            <Button variant="secondary" size="xs" onClick={() => setSelectedJobForModal(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="xs"
              onClick={() => handleApply(selectedJobForModal)}
              disabled={applicationService.hasStudentApplied(selectedJobForModal.id, profile.id)}
            >
              {applicationService.hasStudentApplied(selectedJobForModal.id, profile.id)
                ? 'Applied'
                : 'Submit Application'}
            </Button>
          </ModalFooter>
        </Modal>
      )}
    </div>
  );
};
