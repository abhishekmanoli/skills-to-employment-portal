import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Handshake, Users, Building2, } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { employerService } from '../services/employerService';
import { jobService } from '../services/jobService';
import { applicationService } from '../services/applicationService';
import { DevPersonaToolbar } from '../components/common/DevPersonaToolbar';
export const EmployerLayout = ({ children, pageTitle = 'Employer Workspace', }) => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const profile = employerService.getProfile();
    const activeJobs = jobService.getJobs().filter((j) => j.status === 'active');
    const totalApps = applicationService.getApplications().length;
    const sections = [
        {
            title: 'Talent Acquisition',
            items: [
                {
                    id: 'dashboard',
                    label: 'Overview',
                    path: '/employer/dashboard',
                    icon: <LayoutDashboard className="w-4 h-4"/>,
                },
                {
                    id: 'jobs',
                    label: 'Job Vacancies',
                    path: '/employer/jobs',
                    icon: <Handshake className="w-4 h-4"/>,
                    badge: activeJobs.length,
                    badgeVariant: 'default',
                },
                {
                    id: 'candidates',
                    label: 'Candidate Pipeline',
                    path: '/employer/candidates',
                    icon: <Users className="w-4 h-4"/>,
                    badge: totalApps,
                    badgeVariant: 'default',
                },
            ],
        },
        {
            title: 'Organization',
            items: [
                {
                    id: 'company',
                    label: 'Company Profile',
                    path: '/employer/company',
                    icon: <Building2 className="w-4 h-4"/>,
                },
            ],
        },
    ];
    return (<>
      <AppLayout sections={sections} portalRole="Employer" pageTitle={pageTitle} userName={currentUser?.name || 'Ananya Iyer'} userEmail={currentUser?.email || 'ananya.iyer@kaveritech.example'} userAvatar={profile.logo} notificationCount={3} onLogout={async () => {
            await logout();
            navigate('/login');
        }}>
        {children}
      </AppLayout>
      <DevPersonaToolbar currentRole="employer"/>
    </>);
};
