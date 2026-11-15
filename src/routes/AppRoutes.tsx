import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Public Layout & Pages
import { PublicLayout } from '../layouts/PublicLayout';
import { LandingPage } from '../pages/public/LandingPage';
import { DesignSystemShowcase } from '../pages/DesignSystemShowcase';

// Auth Pages
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';

// Student Layout & Pages
import { StudentLayout } from '../layouts/StudentLayout';
import { StudentDashboard } from '../pages/student/StudentDashboard';
import { StudentProfilePage } from '../pages/student/StudentProfilePage';
import { SkillAssessmentPage } from '../pages/student/SkillAssessmentPage';
import { SkillGapAnalysisPage } from '../pages/student/SkillGapAnalysisPage';
import { JobDiscoveryPage } from '../pages/student/JobDiscoveryPage';
import { MyApplicationsPage } from '../pages/student/MyApplicationsPage';

// Employer Layout & Pages
import { EmployerLayout } from '../layouts/EmployerLayout';
import { EmployerDashboard } from '../pages/employer/EmployerDashboard';
import { EmployerJobsPage } from '../pages/employer/EmployerJobsPage';
import { CandidateManagementPage } from '../pages/employer/CandidateManagementPage';
import { CompanyProfilePage } from '../pages/employer/CompanyProfilePage';

// Admin Layout & Pages
import { AdminLayout } from '../layouts/AdminLayout';
import { AdminDashboard } from '../pages/admin/AdminDashboard';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route
        path="/"
        element={
          <PublicLayout>
            <LandingPage />
          </PublicLayout>
        }
      />
      <Route path="/design-system" element={<DesignSystemShowcase />} />

      {/* Auth Pages */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Student Portal Pages */}
      <Route
        path="/student/dashboard"
        element={
          <StudentLayout pageTitle="Student Career Dashboard">
            <StudentDashboard />
          </StudentLayout>
        }
      />
      <Route
        path="/student/profile"
        element={
          <StudentLayout pageTitle="Student Profile & Qualifications">
            <StudentProfilePage />
          </StudentLayout>
        }
      />
      <Route
        path="/student/assessments"
        element={
          <StudentLayout pageTitle="Skill Assessment & Badging">
            <SkillAssessmentPage />
          </StudentLayout>
        }
      />
      <Route
        path="/student/gap-analysis"
        element={
          <StudentLayout pageTitle="Rule-Based Skill Gap Analysis">
            <SkillGapAnalysisPage />
          </StudentLayout>
        }
      />
      <Route
        path="/student/jobs"
        element={
          <StudentLayout pageTitle="Job & Internship Opportunities">
            <JobDiscoveryPage />
          </StudentLayout>
        }
      />
      <Route
        path="/student/applications"
        element={
          <StudentLayout pageTitle="My Application Tracking">
            <MyApplicationsPage />
          </StudentLayout>
        }
      />

      {/* Employer Workspace Pages */}
      <Route
        path="/employer/dashboard"
        element={
          <EmployerLayout pageTitle="Employer Talent Acquisition">
            <EmployerDashboard />
          </EmployerLayout>
        }
      />
      <Route
        path="/employer/jobs"
        element={
          <EmployerLayout pageTitle="Manage Job Vacancies">
            <EmployerJobsPage />
          </EmployerLayout>
        }
      />
      <Route
        path="/employer/candidates"
        element={
          <EmployerLayout pageTitle="Candidate Pipeline Management">
            <CandidateManagementPage />
          </EmployerLayout>
        }
      />
      <Route
        path="/employer/company"
        element={
          <EmployerLayout pageTitle="Company Profile & Branding">
            <CompanyProfilePage />
          </EmployerLayout>
        }
      />

      {/* Admin Governance Portal Pages */}
      <Route
        path="/admin/dashboard"
        element={
          <AdminLayout pageTitle="System Administration">
            <AdminDashboard />
          </AdminLayout>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
