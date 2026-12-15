import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '../../utils/cn';
import { NotificationsPanel } from '../common/NotificationsPanel';
import { notificationService } from '../../services/miscServices';
import { useDataChanged } from '../../context/AuthContext';
export const AppLayout = ({ sections, portalRole = 'Student', pageTitle, breadcrumbs, userName, userEmail, userAvatar, notificationCount: _notificationCount = 0, onLogout, children, contentClassName, }) => {
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    useDataChanged();
    const unread = notificationService.unreadCount();
    return (<div className="min-h-screen bg-background flex flex-col selection:bg-neutral-900 selection:text-white">
      {/* Sidebar navigation */}
      <Sidebar sections={sections} portalRole={portalRole} userName={userName} userEmail={userEmail} userAvatar={userAvatar} onLogout={onLogout} mobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)} collapsed={collapsed} onToggleCollapse={() => setCollapsed(!collapsed)}/>

      {/* Main Workspace */}
      <div className={cn('portal-workspace transition-all duration-200', collapsed ? 'lg:pl-16' : 'lg:pl-56')}>
        <Header pageTitle={pageTitle} breadcrumbs={breadcrumbs} userName={userName} userRole={portalRole} userAvatar={userAvatar} notificationCount={unread} onNotificationClick={() => setNotifOpen((o) => !o)} onMobileMenuToggle={() => setMobileSidebarOpen(true)} onLogout={onLogout}/>

        <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)}/>

        <main className={cn('portal-content flex-1 py-6 sm:py-8', contentClassName)}>
          {children}
        </main>
      </div>
    </div>);
};
