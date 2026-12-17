import { SelectMenu } from '@/components/ui/SelectMenu';
import React, { useState } from 'react';
import { Plus, Pencil, MapPin } from 'lucide-react';
import { adminApi } from '../../services/adminService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { PageHeader, SearchBox, FilterSelect, Loading, Empty, ErrorNote, Field, inputCls, ConfirmDialog, useAdminData } from './adminUi';

const TYPES = { 'skill centre': 'Skill centre', counselling: 'Counselling', 'employment exchange': 'Employment exchange' };
const BLANK = { name: '', type: 'skill centre', description: '', address: '', city: 'Belagavi', phone: '', email: '', website: '', hours: '', lat: '', lng: '' };

/** UC12 — manage local support services shown on the job seekers' map (FR7). */
export const ServicesAdminPage = () => {
  const { success, error: toastError } = useToast();
  const { data, setData, error, loading } = useAdminData(() => adminApi.services());
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deactivating, setDeactivating] = useState(null);

  const list = data || [];
  const rows = list
    .filter((s) => !type || s.type === type)
    .filter((s) => !q || `${s.name} ${s.city} ${s.address}`.toLowerCase().includes(q.toLowerCase()));
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const edit = (s) => setForm({ ...BLANK, ...s, lat: s.geo.coordinates[1], lng: s.geo.coordinates[0] });

  const save = async () => {
    const lat = Number(form.lat);
    const lng = Number(form.lng);
    if (!form.name.trim()) return toastError('Name is required.');
    if (!(lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) || form.lat === '' || form.lng === '') return toastError('Enter a valid latitude and longitude.');
    setSaving(true);
    try {
      const body = { ...form, lat, lng };
      const saved = form.id ? await adminApi.updateService(form.id, body) : await adminApi.createService(body);
      setData(form.id ? list.map((s) => (s.id === saved.id ? saved : s)) : [saved, ...list]);
      success(form.id ? 'Service updated.' : 'Service added to the map.');
      setForm(null);
    } catch (e) {
      toastError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const setActive = async (s, active) => {
    try {
      const saved = active ? await adminApi.updateService(s.id, { active: true }) : await adminApi.deactivateService(s.id);
      setData(list.map((x) => (x.id === saved.id ? saved : x)));
      success(`${s.name} ${active ? 'reactivated' : 'removed from the map'}.`);
    } catch (e) {
      toastError(e.message);
      throw e;
    }
  };

  const useMyLocation = () =>
    navigator.geolocation?.getCurrentPosition(
      (p) => setForm((f) => ({ ...f, lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) })),
      () => toastError('Could not read your location.')
    );

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Support Services"
        description="Skill centres, career counselling and employment exchanges shown on the job seekers' map."
        actions={<Button size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setForm({ ...BLANK })}>Add service</Button>}
      />
      <ErrorNote error={error} />
      <div className="flex flex-col sm:flex-row gap-2 justify-between">
        <FilterSelect value={type} onChange={setType} options={[{ value: '', label: `All types (${list.length})` }, ...Object.entries(TYPES).map(([v, l]) => ({ value: v, label: l }))]} />
        <SearchBox value={q} onChange={setQ} placeholder="Search name, city, address" />
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 overflow-x-auto">
        {loading ? (
          <Loading />
        ) : rows.length === 0 ? (
          <Empty>No services yet.</Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Service</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="whitespace-nowrap">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((s) => (
                <TableRow key={s.id} className={s.active === false ? 'opacity-60' : ''}>
                  <TableCell>
                    <p className="font-medium text-neutral-900">{s.name}</p>
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${s.geo.coordinates[1]}&mlon=${s.geo.coordinates[0]}#map=16/${s.geo.coordinates[1]}/${s.geo.coordinates[0]}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-neutral-500 hover:underline inline-flex items-center gap-0.5"
                    >
                      <MapPin className="w-3 h-3" /> {s.geo.coordinates[1].toFixed(4)}, {s.geo.coordinates[0].toFixed(4)}
                    </a>
                  </TableCell>
                  <TableCell><Badge variant="outline">{TYPES[s.type]}</Badge></TableCell>
                  <TableCell className="text-xs">{s.address}<br /><span className="text-neutral-500">{s.city}</span></TableCell>
                  <TableCell className="text-xs">{s.phone || '—'}<br /><span className="text-neutral-500">{s.hours}</span></TableCell>
                  <TableCell>{s.active === false ? <Badge variant="default">Inactive</Badge> : <Badge variant="success">On map</Badge>}</TableCell>
                  <TableCell className="whitespace-nowrap space-x-1.5">
                    <Button size="xs" variant="ghost" leftIcon={<Pencil className="w-3 h-3" />} onClick={() => edit(s)}>Edit</Button>
                    {s.active === false ? (
                      <Button size="xs" variant="secondary" onClick={() => setActive(s, true).catch(() => {})}>Reactivate</Button>
                    ) : (
                      <Button size="xs" variant="danger" onClick={() => setDeactivating(s)}>Remove</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Modal isOpen={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit support service' : 'Add support service'} size="lg">
        {form && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Name *"><input className={inputCls} value={form.name} onChange={set('name')} /></Field>
              <Field label="Type">
                <SelectMenu className={inputCls} value={form.type} onChange={set('type')}>{Object.entries(TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</SelectMenu>
              </Field>
            </div>
            <Field label="Description"><textarea rows={2} className={inputCls} value={form.description || ''} onChange={set('description')} /></Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Address"><input className={inputCls} value={form.address || ''} onChange={set('address')} /></Field>
              <Field label="City"><input className={inputCls} value={form.city || ''} onChange={set('city')} /></Field>
              <Field label="Phone"><input className={inputCls} value={form.phone || ''} onChange={set('phone')} /></Field>
              <Field label="Opening hours"><input className={inputCls} value={form.hours || ''} onChange={set('hours')} placeholder="Mon–Sat 10:00–17:30" /></Field>
            </div>
            <div className="grid grid-cols-2 gap-3 items-end">
              <Field label="Latitude *" hint="Belagavi ≈ 15.85"><input className={inputCls} value={form.lat} onChange={set('lat')} /></Field>
              <Field label="Longitude *" hint="Belagavi ≈ 74.50"><input className={inputCls} value={form.lng} onChange={set('lng')} /></Field>
            </div>
            <button type="button" onClick={useMyLocation} className="text-xs text-neutral-600 hover:underline">Use my current location</button>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="secondary" size="sm" onClick={() => setForm(null)}>Cancel</Button>
              <Button size="sm" isLoading={saving} onClick={save}>{form.id ? 'Save changes' : 'Add service'}</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deactivating}
        title="Remove from map"
        message={deactivating ? `${deactivating.name} will no longer be shown to job seekers. You can reactivate it later.` : ''}
        confirmLabel="Remove"
        danger
        onConfirm={() => setActive(deactivating, false)}
        onClose={() => setDeactivating(null)}
      />
    </div>
  );
};
