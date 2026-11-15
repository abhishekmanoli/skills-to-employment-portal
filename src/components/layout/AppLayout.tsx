import React, { useState } from 'react';
import { Sidebar, NavSection } from './Sidebar';
import { Header } from './Header';
import { cn } from '../../utils/cn';

export interface AppLayoutProps {
  sections: NavSection[];
  portalRole?: 'Student' | 'Employer' | 'Admin' | 'Guest';
  pageTitle?: string;
  breadcrumbs?: { label: string; href?: string }[];
  userName?: string;
  userEmail?: string;
  userAvatar?: string;
  notificationCount?: number;
  onLogout?: () => void;
  children: React.ReactNode;
  contentClassName?: string;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  sections,
  portalRole = 'Student',
  pageTitle,
  breadcrumbs,
  userName,
  userEmail,
  userAvatar,
  notificationCount = 0,
  onLogout,
  children,
  contentClassName,
}) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-neutral-900 selection:text-white">
      {/* Sidebar navigation */}
      <Sidebar
        sections={sections}
        portalRole={portalRole}
        userName={userName}
        userEmail={userEmail}
        userAvatar={userAvatar}
        onLogout={onLogout}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
      />

      {/* Main Workspace */}
      <div
        className={cn(
          'portal-workspace transition-all duration-200',
          collapsed ? 'lg:pl-16' : 'lg:pl-56'
        )}
      >
        <Header
          pageTitle={pageTitle}
          breadcrumbs={breadcrumbs}
          userName={userName}
          userRole={portalRole}
          userAvatar={userAvatar}
          notificationCount={notificationCount}
          onMobileMenuToggle={() => setMobileSidebarOpen(true)}
          onLogout={onLogout}
        />

        <main className={cn('portal-content flex-1 py-6 sm:py-8', contentClassName)}>
          {children}
        </main>
      </div>
    </div>
  );
};
