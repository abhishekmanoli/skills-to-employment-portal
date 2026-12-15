import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calendar, Target, } from 'lucide-react';
import { applicationService } from '../../services/applicationService';
import { studentService } from '../../services/studentService';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
export const MyApplicationsPage = () => {
    const profile = studentService.getProfile();
    const [filterStatus, setFilterStatus] = useState('All');
    const applications = applicationService.getApplicationsByStudent(profile.id);
    const statusVariantMap = {
        'Applied': 'brand',
        'Under Review': 'warning',
        'Shortlisted': 'success',
        'Interview Scheduled': 'accent',
        'Selected': 'success',
        'Rejected': 'danger',
    };
    const filteredApps = applications.filter((app) => {
        if (filterStatus === 'All')
            return true;
        return app.status === filterStatus;
    });
    return (<div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-neutral-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-neutral-900">
            My Applications
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            Track status updates synchronized with employer review pipelines.
          </p>
        </div>

        <Link to="/student/jobs">
          <Button variant="primary" size="sm">
            Browse Opportunities
          </Button>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 pb-1">
        {['All', 'Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'].map((status) => (<button key={status} onClick={() => setFilterStatus(status)} className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${filterStatus === status
                ? 'bg-neutral-900 text-white'
                : 'bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200'}`}>
            {status}
          </button>))}
      </div>

      {/* Applications List */}
      <div className="space-y-3">
        {filteredApps.length === 0 ? (<Card className="text-center py-12">
            <Building2 className="w-10 h-10 text-neutral-300 mx-auto mb-2"/>
            <h4 className="font-semibold text-neutral-800 text-sm">No applications found</h4>
            <p className="text-xs text-neutral-500 mt-0.5">
              Explore open vacancies and submit your application.
            </p>
            <div className="mt-3">
              <Link to="/student/jobs">
                <Button variant="secondary" size="xs">
                  Browse Jobs
                </Button>
              </Link>
            </div>
          </Card>) : (filteredApps.map((app) => (<Card key={app.id} className="p-4 sm:p-5 hover:border-neutral-300 transition-colors">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-sm sm:text-base font-semibold text-neutral-900 truncate">
                      {app.jobTitle}
                    </h3>
                    <Badge variant={statusVariantMap[app.status]} size="xs" hasDot>
                      {app.status}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 text-xs text-neutral-500">
                    <span className="font-medium text-neutral-800">{app.companyName}</span>
                    <span>•</span>
                    <span>{app.jobLocation}</span>
                    <span>•</span>
                    <span>{app.jobType}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-neutral-400">
                      <Calendar className="w-3 h-3"/> {new Date(app.appliedAt).toLocaleDateString()}
                    </span>
                  </div>

                  {app.history?.length > 0 && (<ol className="flex flex-wrap items-center gap-1.5 mt-2" aria-label="Status timeline">
                      {app.history.map((h, i) => (<li key={i} className="flex items-center gap-1.5">
                          {i > 0 && <span className="w-4 h-px bg-neutral-300"/>}
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border ${h.status === 'Rejected' ? 'border-red-200 bg-red-50 text-red-700' : h.status === 'Selected' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-neutral-200 bg-white text-neutral-700'}`}>
                            {h.status} · {new Date(h.at).toLocaleDateString()}
                          </span>
                        </li>))}
                    </ol>)}

                  {app.notes && (<div className="p-2.5 rounded-md bg-neutral-50 border border-neutral-200/60 text-xs text-neutral-600 flex items-start gap-2 mt-2">
                      <span className="font-medium text-neutral-900">Note:</span> {app.notes}
                    </div>)}
                </div>

                {/* Score & Actions */}
                <div className="flex items-center gap-3 sm:flex-col sm:items-end flex-shrink-0">
                  <div className="text-right">
                    <span className="text-[11px] text-neutral-400 block">Readiness</span>
                    <span className="text-lg font-bold text-neutral-900">
                      {app.matchScore}%
                    </span>
                  </div>

                  <Link to={`/student/gap-analysis?jobId=${app.jobId}`}>
                    <Button variant="secondary" size="xs" leftIcon={<Target className="w-3 h-3 text-neutral-500"/>}>
                      Gap Diagnostic
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>)))}
      </div>
    </div>);
};
