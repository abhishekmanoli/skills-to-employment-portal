import React, { useState } from 'react';
import { adminApi, fmtDate } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ImageOrInitials } from '../../components/common/ImageOrInitials';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { PageHeader, SearchBox, FilterSelect, Loading, Empty, ErrorNote, ConfirmDialog, useAdminData } from './adminUi';

const ROLE_LABEL = { student: 'Job seeker', employer: 'Employer / NGO', admin: 'Admin' };
const ROLE_VARIANT = { student: 'default', employer: 'brand', admin: 'warning' };

/** User management — search, filter by role, deactivate / reactivate accounts. */
export const UsersPage = () => {
  const { currentUser } = useAuth();
  const { success, error: toastError } = useToast();
  const { data: users, setData, error, loading } = useAdminData(() => adminApi.users());
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [target, setTarget] = useState(null);

  const list = users || [];
  const rows = list
    .filter((u) => !role || u.role === role)
    .filter((u) => !status || (status === 'active' ? u.active !== false : u.active === false))
    .filter((u) => !q || `${u.name} ${u.email} ${u.phone || ''} ${u.location?.city || ''}`.toLowerCase().includes(q.toLowerCase()));

  const toggle = async (u) => {
    try {
      const updated = await adminApi.setUserActive(u.id, u.active === false);
      setData(list.map((x) => (x.id === u.id ? updated : x)));
      success(`${u.name} is now ${updated.active === false ? 'deactivated' : 'active'}.`);
    } catch (e) {
      toastError(e.message);
      throw e;
    }
  };

  return (
    <div className="space-y-5 pb-12">
      <PageHeader title="User Management" description="All registered accounts. Deactivated users cannot sign in, and their existing sessions stop working immediately." />
      <ErrorNote error={error} />
      <div className="flex flex-col sm:flex-row gap-2 justify-between">
        <div className="flex gap-2 flex-wrap">
          <FilterSelect value={role} onChange={setRole} options={[{ value: '', label: `All roles (${list.length})` }, ...Object.entries(ROLE_LABEL).map(([v, l]) => ({ value: v, label: `${l} (${list.filter((u) => u.role === v).length})` }))]} />
          <FilterSelect value={status} onChange={setStatus} options={[{ value: '', label: 'Any status' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Deactivated' }]} />
        </div>
        <SearchBox value={q} onChange={setQ} placeholder="Search name, email, phone, city" />
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 overflow-x-auto">
        {loading ? (
          <Loading />
        ) : rows.length === 0 ? (
          <Empty>No users match.</Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Phone / City</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Last login</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="whitespace-nowrap">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <ImageOrInitials src={u.avatar} name={u.name} className="w-8 h-8 rounded-full" />
                      <div>
                        <p className="font-medium text-neutral-900">{u.name}{u.id === currentUser?.id && <span className="text-[10px] text-neutral-400 ml-1">(you)</span>}</p>
                        <p className="text-[11px] text-neutral-500">{u.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant={ROLE_VARIANT[u.role]}>{ROLE_LABEL[u.role]}</Badge></TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{u.phone || '—'}<br /><span className="text-neutral-500">{u.location?.city || ''}</span></TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{fmtDate(u.createdAt)}</TableCell>
                  <TableCell className="text-xs whitespace-nowrap">{u.lastLoginAt ? fmtDate(u.lastLoginAt) : 'Never'}</TableCell>
                  <TableCell>{u.active === false ? <Badge variant="danger">Deactivated</Badge> : <Badge variant="success">Active</Badge>}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {u.id !== currentUser?.id && (
                      u.active === false ? (
                        <Button size="xs" variant="secondary" onClick={() => toggle(u).catch(() => {})}>Reactivate</Button>
                      ) : (
                        <Button size="xs" variant="danger" onClick={() => setTarget(u)}>Deactivate</Button>
                      )
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <ConfirmDialog
        open={!!target}
        title="Deactivate account"
        message={target ? `${target.name} (${target.email}) will be signed out and blocked from logging in. You can reactivate them later.` : ''}
        confirmLabel="Deactivate"
        danger
        onConfirm={() => toggle(target)}
        onClose={() => setTarget(null)}
      />
    </div>
  );
};
