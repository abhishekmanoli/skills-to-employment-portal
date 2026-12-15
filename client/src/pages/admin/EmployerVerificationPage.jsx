import React, { useState } from 'react';
import { Globe, MapPin, Building2, Users2 } from 'lucide-react';
import { adminApi, fmtDate } from '../../services/adminService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ImageOrInitials } from '../../components/common/ImageOrInitials';
import { PageHeader, SearchBox, FilterSelect, Loading, Empty, ErrorNote, ConfirmDialog, useAdminData } from './adminUi';

/** FR9 — approve or reject employers / NGOs after reviewing their details. */
export const EmployerVerificationPage = () => {
  const { success, error: toastError } = useToast();
  const { data, setData, error, loading } = useAdminData(() => Promise.all([adminApi.employers(), adminApi.vacancies()]));
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('unverified');
  const [revoking, setRevoking] = useState(null);

  const [employers, vacancies] = data || [[], []];
  const rows = employers
    .filter((e) => (filter === 'all' ? true : filter === 'verified' ? e.verified : !e.verified))
    .filter((e) => !q || `${e.companyName} ${e.location} ${e.industry}`.toLowerCase().includes(q.toLowerCase()));
  const jobsOf = (id) => vacancies.filter((v) => v.employerId === id);

  const save = async (e, approved, reason) => {
    try {
      const updated = await adminApi.verifyEmployer(e.id, approved, reason);
      setData([employers.map((x) => (x.id === e.id ? updated : x)), vacancies]);
      success(`${e.companyName} ${approved ? 'is now verified' : 'is no longer verified'}.`, 'Employer updated');
    } catch (err) {
      toastError(err.message);
      throw err;
    }
  };

  return (
    <div className="space-y-5 pb-12">
      <PageHeader title="Employers & NGOs" description="Employers cannot verify themselves. Check each organisation's details before giving it the verified badge." />
      <ErrorNote error={error} />
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
        <FilterSelect
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'unverified', label: `Waiting for verification (${employers.filter((e) => !e.verified).length})` },
            { value: 'verified', label: `Verified (${employers.filter((e) => e.verified).length})` },
            { value: 'all', label: `All (${employers.length})` },
          ]}
        />
        <SearchBox value={q} onChange={setQ} placeholder="Search organisations" />
      </div>

      {loading ? (
        <Loading />
      ) : rows.length === 0 ? (
        <div className="bg-white rounded-xl border border-neutral-200"><Empty>No organisations here.</Empty></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {rows.map((e) => {
            const jobs = jobsOf(e.id);
            return (
              <div key={e.id} className="bg-white rounded-xl border border-neutral-200 p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <ImageOrInitials src={e.logo} name={e.companyName} className="w-11 h-11 rounded-lg" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-neutral-900">{e.companyName}</h3>
                      <Badge variant="outline">{e.orgType === 'NGO' ? 'NGO' : 'Company'}</Badge>
                      {e.verified ? <Badge variant="success">Verified</Badge> : <Badge variant="warning">Unverified</Badge>}
                    </div>
                    <p className="text-xs text-neutral-500">Joined {fmtDate(e.createdAt)}</p>
                  </div>
                </div>
                <p className="text-xs text-neutral-700">{e.description || 'No description provided.'}</p>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-600">
                  <span className="inline-flex items-center gap-1"><Building2 className="w-3 h-3" /> {e.industry || '—'}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {e.location || '—'}</span>
                  <span className="inline-flex items-center gap-1"><Users2 className="w-3 h-3" /> {e.size || '—'}</span>
                  <span className="inline-flex items-center gap-1 truncate"><Globe className="w-3 h-3" /> {e.website ? <a href={e.website} target="_blank" rel="noreferrer" className="hover:underline truncate">{e.website.replace(/^https?:\/\//, '')}</a> : '—'}</span>
                </div>
                <p className="text-[11px] text-neutral-500">
                  {jobs.length} vacanc{jobs.length === 1 ? 'y' : 'ies'} posted • {jobs.filter((j) => j.verified).length} approved • {jobs.filter((j) => (j.verificationStatus || 'pending') === 'pending').length} pending
                </p>
                {e.verificationNote && <p className="text-[11px] text-red-700">Note: {e.verificationNote}</p>}
                <div className="flex justify-end gap-2 pt-1 border-t border-neutral-100">
                  {e.verified ? (
                    <Button size="xs" variant="secondary" onClick={() => setRevoking(e)}>Revoke verification</Button>
                  ) : (
                    <>
                      <Button size="xs" variant="danger" onClick={() => setRevoking(e)}>Decline</Button>
                      <Button size="xs" variant="success" onClick={() => save(e, true).catch(() => {})}>Verify organisation</Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!revoking}
        title={revoking?.verified ? 'Revoke verification' : 'Decline verification'}
        message={revoking ? `${revoking.companyName} will be told why. Its vacancies stay as they are; review them on the Vacancies page.` : ''}
        confirmLabel={revoking?.verified ? 'Revoke' : 'Decline'}
        danger
        askReason
        onConfirm={(reason) => save(revoking, false, reason)}
        onClose={() => setRevoking(null)}
      />
    </div>
  );
};
