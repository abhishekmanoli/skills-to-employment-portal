import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, User, GraduationCap, Target, Handshake, FileCheck, PlayCircle, MapPin, } from 'lucide-react';
import { useDataChanged } from '../context/AuthContext';
import { AppLayout } from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/studentService';
import { applicationService } from '../services/applicationService';
import { DevPersonaToolbar } from '../components/common/DevPersonaToolbar';
export const StudentLayout = ({ children, pageTitle = 'Student Portal', }) => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    useDataChanged();
    const profile = studentService.getProfile();
    const applications = applicationService.getApplicationsByStudent(profile.id);
    const sections = [
        {
            title: 'Career & Readiness',
            items: [
                {
                    id: 'dashboard',
                    label: 'Dashboard',
                    path: '/student/dashboard',
                    icon: <LayoutDashboard className="w-4 h-4"/>,
                },
                {
                    id: 'profile',
                    label: 'Profile & Resume',
                    path: '/student/profile',
                    icon: <User className="w-4 h-4"/>,
                    badge: `${profile.profileCompletion}%`,
                    badgeVariant: profile.profileCompletion >= 80 ? 'success' : 'warning',
                },
                {
                    id: 'assessments',
                    label: 'Skill Assessments',
                    path: '/student/assessments',
                    icon: <GraduationCap className="w-4 h-4"/>,
                },
                {
                    id: 'gap-analysis',
                    label: 'Skill Gap Analysis',
                    path: '/student/gap-analysis',
                    icon: <Target className="w-4 h-4"/>,
                },
            ],
        },
        {
            title: 'Employment',
            items: [
                {
                    id: 'jobs',
                    label: 'Job Discovery',
                    path: '/student/jobs',
                    icon: <Handshake className="w-4 h-4"/>,
                },
                {
                    id: 'applications',
                    label: 'My Applications',
                    path: '/student/applications',
                    icon: <FileCheck className="w-4 h-4"/>,
                    badge: applications.length,
                    badgeVariant: 'default',
                },
            ],
        },
        {
            title: 'Learn & Get Support',
            items: [
                {
                    id: 'trainings',
                    label: 'Free Training',
                    path: '/student/trainings',
                    icon: <GraduationCap className="w-4 h-4"/>,
                },
                {
                    id: 'learn',
                    label: 'Learning Library',
                    path: '/student/learn',
                    icon: <PlayCircle className="w-4 h-4"/>,
                },
                {
                    id: 'services',
                    label: 'Support Centres',
                    path: '/student/services',
                    icon: <MapPin className="w-4 h-4"/>,
                },
            ],
        },
    ];
    return (<>
      <AppLayout sections={sections} portalRole="Student" pageTitle={pageTitle} userName={currentUser?.name || profile.fullName} userEmail={currentUser?.email || profile.email} userAvatar={profile.avatar} notificationCount={2} onLogout={async () => {
            await logout();
            navigate('/login');
        }}>
        {children}
      </AppLayout>
      <DevPersonaToolbar currentRole="student"/>
    </>);
};
