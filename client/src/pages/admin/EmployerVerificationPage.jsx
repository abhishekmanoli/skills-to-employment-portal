import React, { useState } from 'react';
import { Globe, MapPin, Building2, Users2 } from 'lucide-react';
import { adminApi, fmtDate } from '../../services/adminService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ImageOrInitials } from '../../components/common/ImageOrInitials';
import { PageHeader, SearchBox, FilterSelect, Loading, Empty, ErrorNote, ConfirmDialog, useAdminData } from './adminUi';

/** FR9 — approve or reject employers / NGOs after reviewing their details. */
/** One icon + text line inside an organisation card. */
const Detail = ({ icon: Icon, children }) => (
  <li className="flex items-center gap-2.5 min-w-0">
    <span className="w-7 h-7 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0"><Icon className="w-3.5 h-3.5" /></span>
    <span className="truncate">{children}</span>
  </li>
);

/** Small number tile (label under a big value). */
const Tile = ({ label, value, accent }) => (
  <div className={`rounded-2xl px-4 py-3 ${accent ? 'bg-brand-50' : 'bg-neutral-50'}`}>
    <div className={`text-2xl font-semibold tracking-tight ${accent ? 'text-brand-600' : 'text-neutral-900'}`}>{value}</div>
    <div className="text-[11px] text-neutral-500">{label}</div>
  </div>
);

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
        <div className="bg-white rounded-3xl shadow-card"><Empty>No organisations here.</Empty></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {rows.map((e) => {
            const jobs = jobsOf(e.id);
            return (
              <article key={e.id} className="group bg-white rounded-3xl shadow-card p-5 sm:p-6 flex flex-col gap-5 hover:-translate-y-0.5 hover:shadow-elevated transition-all duration-200">
                {/* Identity */}
                <header className="flex items-start gap-4">
                  <ImageOrInitials src={e.logo} name={e.companyName} className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-700 font-semibold flex-shrink-0" />
                  <div className="flex-1 min-w-0 space-y-1">
                    <h3 className="text-base font-semibold text-neutral-900 tracking-tight truncate">{e.companyName}</h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline">{e.orgType === 'NGO' ? 'NGO' : 'Company'}</Badge>
                      <span className="text-xs text-neutral-400">Joined {fmtDate(e.createdAt)}</span>
                    </div>
                  </div>
                  {e.verified ? <Badge variant="success" hasDot>Verified</Badge> : <Badge variant="warning" hasDot>Unverified</Badge>}
                </header>

                <p className="text-sm text-neutral-600 leading-relaxed line-clamp-2">{e.description || 'No description provided.'}</p>

                {/* Details */}
                <ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs text-neutral-700">
                  <Detail icon={Building2}>{e.industry || '—'}</Detail>
                  <Detail icon={MapPin}>{e.location || '—'}</Detail>
                  <Detail icon={Users2}>{e.size || '—'}</Detail>
                  <Detail icon={Globe}>{e.website ? <a href={e.website} target="_blank" rel="noreferrer" className="hover:text-brand-600 hover:underline truncate">{e.website.replace(/^https?:\/\//, '')}</a> : '—'}</Detail>
                </ul>

                {/* Vacancy numbers */}
                <div className="grid grid-cols-3 gap-3">
                  <Tile label="Vacancies" value={jobs.length} />
                  <Tile label="Approved" value={jobs.filter((j) => j.verified).length} />
                  <Tile label="Pending" value={jobs.filter((j) => (j.verificationStatus || 'pending') === 'pending').length} accent />
                </div>

                {e.verificationNote && <p className="rounded-2xl bg-red-50 px-4 py-2.5 text-xs text-red-700">Note: {e.verificationNote}</p>}

                <footer className="flex justify-end gap-2 mt-auto">
                  {e.verified ? (
                    <Button size="sm" variant="secondary" onClick={() => setRevoking(e)}>Revoke verification</Button>
                  ) : (
                    <>
                      <Button size="sm" variant="secondary" onClick={() => setRevoking(e)}>Decline</Button>
                      <Button size="sm" variant="accent" onClick={() => save(e, true).catch(() => {})}>Verify organisation</Button>
                    </>
                  )}
                </footer>
              </article>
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
