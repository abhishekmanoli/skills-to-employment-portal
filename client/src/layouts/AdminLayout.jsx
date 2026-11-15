import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, ShieldCheck, Briefcase, BarChart3, } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { DevPersonaToolbar } from '../components/common/DevPersonaToolbar';
import { useAuth } from '../context/AuthContext';
export const AdminLayout = ({ children, pageTitle = 'System Administration', }) => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const sections = [
        {
            title: 'Platform Overview',
            items: [
                {
                    id: 'dashboard',
                    label: 'Admin Overview',
                    path: '/admin/dashboard',
                    icon: <LayoutDashboard className="w-4 h-4"/>,
                },
                {
                    id: 'analytics',
                    label: 'Platform Analytics',
                    path: '/admin/dashboard#analytics',
                    icon: <BarChart3 className="w-4 h-4"/>,
                },
            ],
        },
        {
            title: 'Governance',
            items: [
                {
                    id: 'users',
                    label: 'User Management',
                    path: '/admin/dashboard#users',
                    icon: <Users className="w-4 h-4"/>,
                },
                {
                    id: 'employers',
                    label: 'Employer Verifications',
                    path: '/admin/dashboard#verifications',
                    icon: <ShieldCheck className="w-4 h-4"/>,
                    badge: '1 Pending',
                    badgeVariant: 'warning',
                },
                {
                    id: 'jobs',
                    label: 'Job Postings Audit',
                    path: '/admin/dashboard#jobs',
                    icon: <Briefcase className="w-4 h-4"/>,
                },
            ],
        },
    ];
    return (<>
      <AppLayout sections={sections} portalRole="Admin" pageTitle={pageTitle} userName={currentUser?.name || 'Marcus Vance'} userEmail={currentUser?.email || 'admin@skillbridge.edu'} notificationCount={1} onLogout={async () => {
            await logout();
            navigate('/login');
        }}>
        {children}
      </AppLayout>
      <DevPersonaToolbar currentRole="admin"/>
    </>);
};
