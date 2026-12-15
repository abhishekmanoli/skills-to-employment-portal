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
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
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
import { VacancyVerificationPage } from '../pages/admin/VacancyVerificationPage';
import { EmployerVerificationPage } from '../pages/admin/EmployerVerificationPage';
import { UsersPage } from '../pages/admin/UsersPage';
import { ReferralsPage } from '../pages/admin/ReferralsPage';
import { TrainingsAdminPage } from '../pages/admin/TrainingsAdminPage';
import { ServicesAdminPage } from '../pages/admin/ServicesAdminPage';
import { LearningAdminPage } from '../pages/admin/LearningAdminPage';
import { LearningLibraryPage } from '../pages/learning/LearningLibraryPage';
import { TrainingsPage } from '../pages/student/TrainingsPage';
import { SupportServicesPage } from '../pages/student/SupportServicesPage';
import { useAuth } from '../context/AuthContext';

/** Protected route (US01): must be logged in with one of the allowed roles. */
const RequireRole = ({ roles, children }) => {
    const { currentUser } = useAuth();
    if (!currentUser)
        return <Navigate to="/login" replace/>;
    if (!roles.includes(currentUser.role))
        return <Navigate to={`/${currentUser.role}/dashboard`} replace/>;
    return children;
};
export const AppRoutes = () => {
    return (<Routes>
      {/* Public Pages */}
      <Route path="/" element={<PublicLayout>
            <LandingPage />
          </PublicLayout>}/>
      <Route path="/design-system" element={<DesignSystemShowcase />}/>

      {/* Auth Pages */}
      <Route path="/login" element={<LoginPage />}/>
      <Route path="/register" element={<RegisterPage />}/>
      <Route path="/forgot-password" element={<ForgotPasswordPage />}/>
      <Route path="/reset-password" element={<ResetPasswordPage />}/>

      {/* Student Portal Pages */}
      <Route path="/student/dashboard" element={<RequireRole roles={['student']}><StudentLayout pageTitle="Student Career Dashboard">
            <StudentDashboard />
          </StudentLayout></RequireRole>}/>
      <Route path="/student/profile" element={<RequireRole roles={['student']}><StudentLayout pageTitle="Student Profile & Qualifications">
            <StudentProfilePage />
          </StudentLayout></RequireRole>}/>
      <Route path="/student/assessments" element={<RequireRole roles={['student']}><StudentLayout pageTitle="Skill Assessment & Badging">
            <SkillAssessmentPage />
          </StudentLayout></RequireRole>}/>
      <Route path="/student/gap-analysis" element={<RequireRole roles={['student']}><StudentLayout pageTitle="Rule-Based Skill Gap Analysis">
            <SkillGapAnalysisPage />
          </StudentLayout></RequireRole>}/>
      <Route path="/student/jobs" element={<RequireRole roles={['student']}><StudentLayout pageTitle="Job & Internship Opportunities">
            <JobDiscoveryPage />
          </StudentLayout></RequireRole>}/>
      <Route path="/student/applications" element={<RequireRole roles={['student']}><StudentLayout pageTitle="My Application Tracking">
            <MyApplicationsPage />
          </StudentLayout></RequireRole>}/>

      {/* Employer Workspace Pages */}
      <Route path="/employer/dashboard" element={<RequireRole roles={['employer']}><EmployerLayout pageTitle="Employer Talent Acquisition">
            <EmployerDashboard />
          </EmployerLayout></RequireRole>}/>
      <Route path="/employer/jobs" element={<RequireRole roles={['employer']}><EmployerLayout pageTitle="Manage Job Vacancies">
            <EmployerJobsPage />
          </EmployerLayout></RequireRole>}/>
      <Route path="/employer/candidates" element={<RequireRole roles={['employer']}><EmployerLayout pageTitle="Candidate Pipeline Management">
            <CandidateManagementPage />
          </EmployerLayout></RequireRole>}/>
      <Route path="/employer/company" element={<RequireRole roles={['employer']}><EmployerLayout pageTitle="Company Profile & Branding">
            <CompanyProfilePage />
          </EmployerLayout></RequireRole>}/>

      {/* Admin Governance Portal Pages */}
      <Route path="/admin/dashboard" element={<RequireRole roles={['admin']}><AdminLayout pageTitle="System Administration">
            <AdminDashboard />
          </AdminLayout></RequireRole>}/>

      {/* Learning, training & support (backend-powered) */}
      <Route path="/learn" element={<PublicLayout><div className="max-w-7xl mx-auto px-4 sm:px-6 py-8"><LearningLibraryPage /></div></PublicLayout>}/>
      <Route path="/student/learn" element={<RequireRole roles={['student']}><StudentLayout pageTitle="Learning Library"><LearningLibraryPage /></StudentLayout></RequireRole>}/>
      <Route path="/student/trainings" element={<RequireRole roles={['student']}><StudentLayout pageTitle="Free Training Catalogue"><TrainingsPage /></StudentLayout></RequireRole>}/>
      <Route path="/student/services" element={<RequireRole roles={['student']}><StudentLayout pageTitle="Local Support Services"><SupportServicesPage /></StudentLayout></RequireRole>}/>
      <Route path="/admin/vacancies" element={<RequireRole roles={['admin']}><AdminLayout pageTitle="Vacancy Verification"><VacancyVerificationPage /></AdminLayout></RequireRole>}/>
      <Route path="/admin/employers" element={<RequireRole roles={['admin']}><AdminLayout pageTitle="Employers & NGOs"><EmployerVerificationPage /></AdminLayout></RequireRole>}/>
      <Route path="/admin/users" element={<RequireRole roles={['admin']}><AdminLayout pageTitle="User Management"><UsersPage /></AdminLayout></RequireRole>}/>
      <Route path="/admin/referrals" element={<RequireRole roles={['admin']}><AdminLayout pageTitle="Referrals"><ReferralsPage /></AdminLayout></RequireRole>}/>
      <Route path="/admin/trainings" element={<RequireRole roles={['admin']}><AdminLayout pageTitle="Free Trainings"><TrainingsAdminPage /></AdminLayout></RequireRole>}/>
      <Route path="/admin/services" element={<RequireRole roles={['admin']}><AdminLayout pageTitle="Support Services"><ServicesAdminPage /></AdminLayout></RequireRole>}/>
      <Route path="/admin/learn" element={<RequireRole roles={['admin']}><AdminLayout pageTitle="Learning Library"><LearningAdminPage /></AdminLayout></RequireRole>}/>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>);
};
