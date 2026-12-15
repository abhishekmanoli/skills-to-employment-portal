import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, ShieldCheck, Briefcase, PlayCircle, FileCheck, GraduationCap, MapPin } from 'lucide-react';
import { adminApi } from '../services/adminService';
import { AppLayout } from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { DevPersonaToolbar } from '../components/common/DevPersonaToolbar';

export const AdminLayout = ({ children, pageTitle = 'System Administration' }) => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState({ vacancies: 0, employers: 0 });

  // Sidebar badges come from the server so they are never stale
  useEffect(() => {
    let alive = true;
    const load = () =>
      Promise.all([adminApi.stats(), adminApi.employers()])
        .then(([s, emps]) => alive && setPending({ vacancies: s.pendingVacancies || 0, employers: emps.filter((e) => !e.verified).length }))
        .catch(() => {});
    load();
    window.addEventListener('skillbridge:admin-changed', load);
    return () => {
      alive = false;
      window.removeEventListener('skillbridge:admin-changed', load);
    };
  }, [pageTitle]);

  const icon = (I) => <I className="w-4 h-4" />;
  const sections = [
    {
      title: 'Platform Overview',
      items: [{ id: 'dashboard', label: 'Admin Overview', path: '/admin/dashboard', icon: icon(LayoutDashboard) }],
    },
    {
      title: 'Verification',
      items: [
        { id: 'vacancies', label: 'Vacancy Verification', path: '/admin/vacancies', icon: icon(Briefcase), badge: pending.vacancies || undefined, badgeVariant: 'warning' },
        { id: 'employers', label: 'Employers & NGOs', path: '/admin/employers', icon: icon(ShieldCheck), badge: pending.employers || undefined, badgeVariant: 'warning' },
      ],
    },
    {
      title: 'People',
      items: [
        { id: 'users', label: 'User Management', path: '/admin/users', icon: icon(Users) },
        { id: 'referrals', label: 'Referrals', path: '/admin/referrals', icon: icon(FileCheck) },
      ],
    },
    {
      title: 'Content',
      items: [
        { id: 'trainings', label: 'Free Trainings', path: '/admin/trainings', icon: icon(GraduationCap) },
        { id: 'services', label: 'Support Services', path: '/admin/services', icon: icon(MapPin) },
        { id: 'learn', label: 'Learning Library', path: '/admin/learn', icon: icon(PlayCircle) },
      ],
    },
  ];

  return (
    <>
      <AppLayout
        sections={sections}
        portalRole="Admin"
        pageTitle={pageTitle}
        userName={currentUser?.name || 'Admin'}
        userEmail={currentUser?.email || ''}
        onLogout={async () => {
          await logout();
          navigate('/login');
        }}
      >
        {children}
      </AppLayout>
      <DevPersonaToolbar currentRole="admin" />
    </>
  );
};
