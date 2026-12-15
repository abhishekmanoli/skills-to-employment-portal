import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Eye, MapPin, IndianRupee, Calendar, ShieldCheck, ShieldAlert } from 'lucide-react';
import { adminApi, fmtDate } from '../../services/adminService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Tabs } from '../../components/ui/Tabs';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { PageHeader, SearchBox, Loading, Empty, ErrorNote, ConfirmDialog, useAdminData } from './adminUi';

const statusBadge = (v) =>
  v.verificationStatus === 'approved' ? <Badge variant="success">Approved</Badge> : v.verificationStatus === 'rejected' ? <Badge variant="danger">Rejected</Badge> : <Badge variant="warning">Pending</Badge>;

/** UC11 — admin checks employer details and approves or rejects each vacancy. */
export const VacancyVerificationPage = () => {
  const { success, error: toastError } = useToast();
  const { data, setData, error, loading } = useAdminData(() => Promise.all([adminApi.vacancies(), adminApi.employers()]));
  const [tab, setTab] = useState('pending');
  const [q, setQ] = useState('');
  const [viewing, setViewing] = useState(null);
  const [rejecting, setRejecting] = useState(null);

  const [vacancies, employers] = data || [[], []];
  const employerById = useMemo(() => Object.fromEntries(employers.map((e) => [e.id, e])), [employers]);
  const count = (s) => vacancies.filter((v) => (s === 'all' ? true : (v.verificationStatus || 'pending') === s)).length;
  const rows = vacancies
    .filter((v) => tab === 'all' || (v.verificationStatus || 'pending') === tab)
    .filter((v) => !q || `${v.title} ${v.companyName} ${v.location}`.toLowerCase().includes(q.toLowerCase()));

  const replace = (v) => setData([vacancies.map((x) => (x.id === v.id ? v : x)), employers]);

  const approve = async (v) => {
    try {
      replace(await adminApi.verifyVacancy(v.id, true));
      success(`"${v.title}" is now visible to job seekers.`, 'Vacancy approved');
      setViewing(null);
    } catch (e) {
      toastError(e.message);
    }
  };
  const reject = async (v, reason) => {
    try {
      replace(await adminApi.verifyVacancy(v.id, false, reason));
      success(`"${v.title}" was rejected. The employer has been notified.`);
      setViewing(null);
    } catch (e) {
      toastError(e.message);
      throw e;
    }
  };

  return (
    <div className="space-y-5 pb-12">
      <PageHeader title="Vacancy Verification" description="Only approved vacancies are shown to job seekers. Check the organisation and the job details before approving, to protect seekers from fake postings." />
      <ErrorNote error={error} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Tabs
          activeTab={tab}
          onChange={setTab}
          tabs={[
            { id: 'pending', label: 'Pending', badge: count('pending') },
            { id: 'approved', label: 'Approved', badge: count('approved') },
            { id: 'rejected', label: 'Rejected', badge: count('rejected') },
            { id: 'all', label: 'All', badge: count('all') },
          ]}
        />
        <SearchBox value={q} onChange={setQ} placeholder="Search title, organisation, place" />
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 overflow-x-auto">
        {loading ? (
          <Loading />
        ) : rows.length === 0 ? (
          <Empty>{tab === 'pending' ? 'Nothing waiting for review. 🎉' : 'No vacancies here.'}</Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vacancy</TableHead>
                <TableHead>Organisation</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Posted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((v) => {
                const emp = employerById[v.employerId];
                return (
                  <TableRow key={v.id}>
                    <TableCell>
                      <p className="font-medium text-neutral-900">{v.title}</p>
                      <p className="text-[11px] text-neutral-500">{v.type} • {v.requiredSkills.length} skills</p>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1 text-xs">
                        {emp?.verified ? <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> : <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />}
                        {v.companyName}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs">{v.location}</TableCell>
                    <TableCell className="text-xs">{fmtDate(v.createdAt)}</TableCell>
                    <TableCell>{statusBadge(v)}</TableCell>
                    <TableCell className="text-right whitespace-nowrap space-x-1.5">
                      <Button size="xs" variant="ghost" leftIcon={<Eye className="w-3.5 h-3.5" />} onClick={() => setViewing(v)}>View</Button>
                      {v.verificationStatus !== 'approved' && <Button size="xs" variant="success" onClick={() => approve(v)}>Approve</Button>}
                      {v.verificationStatus !== 'rejected' && <Button size="xs" variant="danger" onClick={() => setRejecting(v)}>Reject</Button>}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <Modal isOpen={!!viewing} onClose={() => setViewing(null)} title={viewing?.title || ''} size="lg">
        {viewing && (() => {
          const emp = employerById[viewing.employerId];
          return (
            <div className="space-y-4 text-sm">
              <div className="flex flex-wrap gap-3 text-xs text-neutral-600">
                <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {viewing.location || '—'}</span>
                <span className="inline-flex items-center gap-1"><IndianRupee className="w-3.5 h-3.5" /> {viewing.salaryRange || 'Not given'}</span>
                <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Apply by {viewing.deadline || '—'}</span>
                {statusBadge(viewing)}
              </div>
              <div className={`rounded-lg border p-3 text-xs ${emp?.verified ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
                <p className="font-semibold">{viewing.companyName} {emp?.orgType === 'NGO' ? '(NGO)' : ''}</p>
                <p>{emp?.verified ? 'Verified organisation' : 'This organisation is NOT verified yet — check it on the Employers page first.'}</p>
                {emp && <p className="mt-1 opacity-80">{emp.industry} • {emp.location} • {emp.website || 'no website'}</p>}
              </div>
              <p className="text-neutral-700 whitespace-pre-line">{viewing.description || 'No description given.'}</p>
              <div>
                <p className="text-xs font-semibold text-neutral-800 mb-1">Required skills</p>
                <div className="flex flex-wrap gap-1">{viewing.requiredSkills.map((s) => <Badge key={s.name} variant="outline">{s.name} ≥ {s.minimumProficiency}%</Badge>)}</div>
              </div>
              {viewing.qualifications?.length > 0 && (
                <div><p className="text-xs font-semibold text-neutral-800 mb-1">Qualifications</p><ul className="list-disc pl-5 text-xs text-neutral-700 space-y-0.5">{viewing.qualifications.map((x) => <li key={x}>{x}</li>)}</ul></div>
              )}
              {viewing.responsibilities?.length > 0 && (
                <div><p className="text-xs font-semibold text-neutral-800 mb-1">Responsibilities</p><ul className="list-disc pl-5 text-xs text-neutral-700 space-y-0.5">{viewing.responsibilities.map((x) => <li key={x}>{x}</li>)}</ul></div>
              )}
              {viewing.verificationNote && <p className="text-xs text-red-700">Rejection reason: {viewing.verificationNote}</p>}
              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-100">
                {viewing.verificationStatus !== 'rejected' && <Button size="sm" variant="danger" leftIcon={<XCircle className="w-4 h-4" />} onClick={() => setRejecting(viewing)}>Reject</Button>}
                {viewing.verificationStatus !== 'approved' && <Button size="sm" variant="success" leftIcon={<CheckCircle2 className="w-4 h-4" />} onClick={() => approve(viewing)}>Approve</Button>}
              </div>
            </div>
          );
        })()}
      </Modal>

      <ConfirmDialog
        open={!!rejecting}
        title="Reject vacancy"
        message={rejecting ? `"${rejecting.title}" will be hidden from job seekers and ${rejecting.companyName} will be told why.` : ''}
        confirmLabel="Reject vacancy"
        danger
        askReason
        onConfirm={(reason) => reject(rejecting, reason)}
        onClose={() => setRejecting(null)}
      />
    </div>
  );
};
