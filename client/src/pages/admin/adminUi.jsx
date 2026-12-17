/** Small building blocks shared by the admin pages. */
import { SelectMenu } from '@/components/ui/SelectMenu';
import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';

export const PageHeader = ({ title, description, actions }) => (
  <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div>
      <h2 className="text-xl font-semibold text-neutral-900">{title}</h2>
      {description && <p className="text-xs sm:text-sm text-neutral-500 mt-0.5 max-w-2xl">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);

export const SearchBox = ({ value, onChange, placeholder = 'Search…' }) => (
  <div className="relative w-full sm:w-64">
    <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full pl-9 pr-3 py-2 text-sm rounded-full border border-transparent shadow-card bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/30"
    />
  </div>
);

export const FilterSelect = ({ value, onChange, options }) => (
  <SelectMenu value={value} onChange={(e) => onChange(e.target.value)} className="text-sm rounded-lg border border-neutral-200 px-3 py-2 bg-white">
    {options.map((o) => (
      <option key={o.value} value={o.value}>{o.label}</option>
    ))}
  </SelectMenu>
);

export const Loading = () => (
  <div className="py-12 flex justify-center items-center gap-2 text-xs text-neutral-500">
    <Loader2 className="w-4 h-4 animate-spin" /> Loading…
  </div>
);

export const Empty = ({ children }) => <div className="py-10 text-center text-sm text-neutral-500">{children}</div>;

export const Field = ({ label, children, hint }) => (
  <label className="block space-y-1">
    <span className="text-xs font-medium text-neutral-700">{label}</span>
    {children}
    {hint && <span className="block text-[11px] text-neutral-400">{hint}</span>}
  </label>
);

export const inputCls = 'w-full text-sm rounded-lg border border-neutral-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/10';

/** Confirm dialog with an optional reason text box (used for reject / revoke / deactivate). */
export const ConfirmDialog = ({ open, title, message, confirmLabel = 'Confirm', danger, askReason, reasonLabel = 'Reason (sent to the user)', onConfirm, onClose }) => {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try {
      await onConfirm(reason.trim());
      setReason('');
      onClose();
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal isOpen={open} onClose={onClose} title={title} size="sm">
      <div className="space-y-3">
        {message && <p className="text-sm text-neutral-600">{message}</p>}
        {askReason && (
          <Field label={reasonLabel}>
            <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className={inputCls} placeholder="e.g. Salary and company address are missing" />
          </Field>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'primary'} size="sm" isLoading={busy} disabled={askReason && !reason.trim()} onClick={submit}>{confirmLabel}</Button>
        </div>
      </div>
    </Modal>
  );
};

/** Hook for "load from API, show errors as toast". */
export function useAdminData(loader, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const reload = React.useCallback(async () => {
    setLoading(true);
    try {
      setData(await loader());
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  React.useEffect(() => {
    reload();
  }, [reload]);
  return { data, setData, error, loading, reload };
}

export const ErrorNote = ({ error }) =>
  error ? <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div> : null;
