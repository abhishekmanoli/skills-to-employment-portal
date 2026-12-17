import { SelectMenu } from '@/components/ui/SelectMenu';
import React, { useState } from 'react';
import { adminApi, REFERRAL_STATUSES, fmtDate } from '../../services/adminService';
import { useToast } from '../../components/ui/Toast';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { PageHeader, SearchBox, FilterSelect, Loading, Empty, ErrorNote, Field, inputCls, useAdminData } from './adminUi';

const VARIANT = { Applied: 'default', 'Under Review': 'brand', Shortlisted: 'accent', 'Interview Scheduled': 'warning', Selected: 'success', Rejected: 'danger' };

/** FR6 — every referral on the platform, with its status timeline. Admins can correct a status. */
export const ReferralsPage = () => {
  const { success, error: toastError } = useToast();
  const { data, setData, error, loading } = useAdminData(() => adminApi.referrals());
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');

  const list = data || [];
  const rows = list
    .filter((r) => !status || r.status === status)
    .filter((r) => !q || `${r.studentName} ${r.studentEmail} ${r.jobTitle} ${r.companyName}`.toLowerCase().includes(q.toLowerCase()));

  const openRow = (r) => {
    setOpen(r);
    setNewStatus(r.status);
    setNote('');
  };

  const save = async () => {
    try {
      const updated = await adminApi.setReferralStatus(open.id, newStatus, note || undefined);
      setData(list.map((x) => (x.id === updated.id ? updated : x)));
      setOpen(updated);
      success(`Status set to ${newStatus}. The job seeker has been notified.`);
    } catch (e) {
      toastError(e.message);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      <PageHeader title="Referrals" description="Every application on the portal, from Applied to Hired. Employers normally update these; admins can step in to correct mistakes." />
      <ErrorNote error={error} />
      <div className="flex flex-col sm:flex-row gap-2 justify-between">
        <FilterSelect
          value={status}
          onChange={setStatus}
          options={[{ value: '', label: `All statuses (${list.length})` }, ...REFERRAL_STATUSES.map((s) => ({ value: s, label: `${s === 'Selected' ? 'Hired (Selected)' : s} (${list.filter((r) => r.status === s).length})` }))]}
        />
        <SearchBox value={q} onChange={setQ} placeholder="Search seeker, job or organisation" />
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 overflow-x-auto">
        {loading ? (
          <Loading />
        ) : rows.length === 0 ? (
          <Empty>No referrals match.</Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job seeker</TableHead>
                <TableHead>Vacancy</TableHead>
                <TableHead>Match</TableHead>
                <TableHead>Applied</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="whitespace-nowrap"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <p className="font-medium text-neutral-900">{r.studentName}</p>
                    <p className="text-[11px] text-neutral-500">{r.studentEmail}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs text-neutral-900">{r.jobTitle}</p>
                    <p className="text-[11px] text-neutral-500">{r.companyName}</p>
                  </TableCell>
                  <TableCell className="text-xs font-semibold">{r.matchScore}%</TableCell>
                  <TableCell className="text-xs">{fmtDate(r.appliedAt)}</TableCell>
                  <TableCell><Badge variant={VARIANT[r.status]}>{r.status}</Badge></TableCell>
                  <TableCell className="whitespace-nowrap"><Button size="xs" variant="ghost" onClick={() => openRow(r)}>Details</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Modal isOpen={!!open} onClose={() => setOpen(null)} title={open ? `${open.studentName} → ${open.jobTitle}` : ''} size="md">
        {open && (
          <div className="space-y-4">
            <p className="text-xs text-neutral-600">{open.companyName} • {open.jobLocation} • match {open.matchScore}%</p>
            {open.missingSkills?.length > 0 && (
              <p className="text-xs text-neutral-600">Missing skills: {open.missingSkills.join(', ')}</p>
            )}
            <div>
              <p className="text-xs font-semibold text-neutral-800 mb-2">Status timeline</p>
              <ol className="border-l-2 border-neutral-200 pl-4 space-y-2">
                {(open.history || []).map((h, i) => (
                  <li key={i} className="relative text-xs">
                    <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-neutral-900" />
                    <span className="font-medium text-neutral-900">{h.status}</span> <span className="text-neutral-500">· {fmtDate(h.at)}</span>
                    {h.note && <p className="text-neutral-600">{h.note}</p>}
                  </li>
                ))}
              </ol>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-neutral-100">
              <Field label="Change status">
                <SelectMenu value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className={inputCls}>
                  {REFERRAL_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </SelectMenu>
              </Field>
              <Field label="Note (optional)">
                <input value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} placeholder="Reason for the change" />
              </Field>
            </div>
            <div className="flex justify-end">
              <Button size="sm" disabled={newStatus === open.status && !note} onClick={save}>Save status</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
