import { SelectMenu } from '@/components/ui/SelectMenu';
import React, { useState } from 'react';
import { Plus, Pencil, ExternalLink } from 'lucide-react';
import { adminApi } from '../../services/adminService';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/Table';
import { PageHeader, SearchBox, Loading, Empty, ErrorNote, Field, inputCls, ConfirmDialog, useAdminData } from './adminUi';

const BLANK = { title: '', provider: '', description: '', skillTags: '', mode: 'online', location: 'Online', durationWeeks: 4, level: 'Beginner', link: '', videoTopic: '' };

/** UC12 — create, edit and deactivate free training courses. */
export const TrainingsAdminPage = () => {
  const { success, error: toastError } = useToast();
  const { data, setData, error, loading } = useAdminData(() => adminApi.trainings());
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null); // null | {..fields, id?}
  const [saving, setSaving] = useState(false);
  const [deactivating, setDeactivating] = useState(null);

  const list = data || [];
  const rows = list.filter((t) => !q || `${t.title} ${t.provider} ${t.skillTags.join(' ')} ${t.location}`.toLowerCase().includes(q.toLowerCase()));
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    if (!form.title.trim() || !form.provider.trim()) return toastError('Title and provider are required.');
    setSaving(true);
    const body = {
      ...form,
      skillTags: String(form.skillTags).split(',').map((s) => s.trim()).filter(Boolean),
      durationWeeks: Number(form.durationWeeks) || 1,
      location: form.mode === 'online' ? 'Online' : form.location,
    };
    try {
      const saved = form.id ? await adminApi.updateTraining(form.id, body) : await adminApi.createTraining(body);
      setData(form.id ? list.map((t) => (t.id === saved.id ? saved : t)) : [saved, ...list]);
      success(form.id ? 'Training updated.' : 'Training added — job seekers can see it now.');
      setForm(null);
    } catch (e) {
      toastError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const setActive = async (t, active) => {
    try {
      const saved = active ? await adminApi.updateTraining(t.id, { active: true }) : await adminApi.deactivateTraining(t.id);
      setData(list.map((x) => (x.id === saved.id ? saved : x)));
      success(`${t.title} ${active ? 'reactivated' : 'deactivated'}.`);
    } catch (e) {
      toastError(e.message);
      throw e;
    }
  };

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        title="Free Trainings"
        description="Courses shown to job seekers and suggested for their missing skills. Skill tags decide which skill gaps a course is suggested for."
        actions={<Button size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setForm({ ...BLANK })}>Add training</Button>}
      />
      <ErrorNote error={error} />
      <SearchBox value={q} onChange={setQ} placeholder="Search course, provider, skill" />

      <div className="bg-white rounded-2xl border border-neutral-200 overflow-x-auto">
        {loading ? (
          <Loading />
        ) : rows.length === 0 ? (
          <Empty>No trainings yet.</Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Skill tags</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Videos</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="whitespace-nowrap">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((t) => (
                <TableRow key={t.id} className={t.active === false ? 'opacity-60' : ''}>
                  <TableCell>
                    <p className="font-medium text-neutral-900 flex items-center gap-1">{t.title}{t.link && <a href={t.link} target="_blank" rel="noreferrer" className="text-neutral-400 hover:text-neutral-800"><ExternalLink className="w-3 h-3" /></a>}</p>
                    <p className="text-[11px] text-neutral-500">{t.provider}</p>
                  </TableCell>
                  <TableCell><div className="flex flex-wrap gap-1 max-w-[220px]">{t.skillTags.map((s) => <Badge key={s} variant="outline">{s}</Badge>)}</div></TableCell>
                  <TableCell className="text-xs">{t.mode === 'online' ? 'Online' : `Offline · ${t.location}`}</TableCell>
                  <TableCell className="text-xs">{t.durationWeeks} wk</TableCell>
                  <TableCell className="text-xs">{t.videos?.length || 0}</TableCell>
                  <TableCell>{t.active === false ? <Badge variant="default">Inactive</Badge> : <Badge variant="success">Active</Badge>}</TableCell>
                  <TableCell className="whitespace-nowrap space-x-1.5">
                    <Button size="xs" variant="ghost" leftIcon={<Pencil className="w-3 h-3" />} onClick={() => setForm({ ...BLANK, ...t, skillTags: t.skillTags.join(', ') })}>Edit</Button>
                    {t.active === false ? (
                      <Button size="xs" variant="secondary" onClick={() => setActive(t, true).catch(() => {})}>Reactivate</Button>
                    ) : (
                      <Button size="xs" variant="danger" onClick={() => setDeactivating(t)}>Deactivate</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Modal isOpen={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit training' : 'Add free training'} size="lg">
        {form && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Title *"><input className={inputCls} value={form.title} onChange={set('title')} placeholder="e.g. MS Excel for Office Jobs" /></Field>
              <Field label="Provider *"><input className={inputCls} value={form.provider} onChange={set('provider')} placeholder="e.g. PMKVY Skill Centre" /></Field>
            </div>
            <Field label="Description"><textarea rows={3} className={inputCls} value={form.description} onChange={set('description')} /></Field>
            <Field label="Skill tags" hint="Comma separated. Must match skill names used in vacancies, e.g. MS Excel, Typing"><input className={inputCls} value={form.skillTags} onChange={set('skillTags')} /></Field>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Field label="Mode">
                <SelectMenu className={inputCls} value={form.mode} onChange={set('mode')}><option value="online">Online</option><option value="offline">Offline</option></SelectMenu>
              </Field>
              <Field label="Location"><input className={inputCls} value={form.mode === 'online' ? 'Online' : form.location} disabled={form.mode === 'online'} onChange={set('location')} /></Field>
              <Field label="Weeks"><input type="number" min="1" className={inputCls} value={form.durationWeeks} onChange={set('durationWeeks')} /></Field>
              <Field label="Level">
                <SelectMenu className={inputCls} value={form.level} onChange={set('level')}>{['Beginner', 'Intermediate', 'Advanced'].map((l) => <option key={l}>{l}</option>)}</SelectMenu>
              </Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Official course link"><input className={inputCls} value={form.link} onChange={set('link')} placeholder="https://" /></Field>
              <Field label="YouTube search topic" hint="Used to find lesson videos. Leave empty to use the first skill tag."><input className={inputCls} value={form.videoTopic} onChange={set('videoTopic')} /></Field>
            </div>
            <p className="text-[11px] text-neutral-500">All trainings on SkillBridge are free (cost ₹0).</p>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="secondary" size="sm" onClick={() => setForm(null)}>Cancel</Button>
              <Button size="sm" isLoading={saving} onClick={save}>{form.id ? 'Save changes' : 'Add training'}</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deactivating}
        title="Deactivate training"
        message={deactivating ? `"${deactivating.title}" will be hidden from job seekers. Existing enrollments are kept.` : ''}
        confirmLabel="Deactivate"
        danger
        onConfirm={() => setActive(deactivating, false)}
        onClose={() => setDeactivating(null)}
      />
    </div>
  );
};
