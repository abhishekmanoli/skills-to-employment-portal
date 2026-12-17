import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationService } from '../../services/miscServices';
import { useDataChanged } from '../../context/AuthContext';

const timeAgo = (iso) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
};

/** FR8 — in-app notifications dropdown (status changes, verification, new matches). */
export const NotificationsPanel = ({ open, onClose }) => {
  useDataChanged();
  const navigate = useNavigate();
  const ref = useRef(null);
  const items = notificationService.getAll();

  useEffect(() => {
    if (!open) return;
    notificationService.refresh().then(() => window.dispatchEvent(new CustomEvent('skillbridge:data-changed'))).catch(() => {});
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && onClose();
    setTimeout(() => document.addEventListener('mousedown', onClick), 0);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div ref={ref} className="fixed top-14 right-3 sm:right-6 z-50 w-[22rem] max-w-[calc(100vw-1.5rem)] bg-white rounded-xl border border-neutral-200 shadow-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-neutral-100">
        <span className="text-sm font-semibold text-neutral-900">Notifications</span>
        <button
          className="text-xs text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-1"
          onClick={() => notificationService.markAllRead()}
        >
          <CheckCheck className="w-3.5 h-3.5" /> Mark all read
        </button>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {items.length === 0 ? (
          <div className="p-6 text-center text-xs text-neutral-500"><Bell className="w-5 h-5 mx-auto mb-2 text-neutral-300" />You&rsquo;re all caught up.</div>
        ) : (
          items.map((n) => (
            <button
              key={n.id}
              onClick={() => {
                notificationService.markRead(n.id);
                onClose();
                if (n.link) navigate(n.link);
              }}
              className={`w-full text-left px-4 py-3 border-b border-neutral-50 hover:bg-neutral-50 flex gap-2.5 ${n.read ? '' : 'bg-orange-50/40'}`}
            >
              <span className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${n.read ? 'bg-transparent' : 'bg-orange-500'}`} />
              <span className="flex-1">
                <span className="block text-xs text-neutral-800 leading-snug">{n.message}</span>
                <span className="block text-[10px] text-neutral-400 mt-0.5">{timeAgo(n.createdAt)}</span>
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
