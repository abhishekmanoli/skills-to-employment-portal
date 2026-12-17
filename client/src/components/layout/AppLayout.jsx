import React, { useState } from 'react';
import { FlowBackdrop } from '../common/FlowBackdrop';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '../../utils/cn';
import { NotificationsPanel } from '../common/NotificationsPanel';
import { notificationService } from '../../services/miscServices';
import { useDataChanged } from '../../context/AuthContext';
export const AppLayout = ({ sections, portalRole = 'Student', pageTitle, breadcrumbs, userName, userEmail, userAvatar, notificationCount: _notificationCount = 0, onLogout, children, contentClassName, }) => {
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    useDataChanged();
    const unread = notificationService.unreadCount();
    return (<div className="portal-glass h-screen overflow-hidden selection:bg-brand-600 selection:text-white">
      <FlowBackdrop />
      {/* Sidebar navigation */}
      <Sidebar sections={sections} portalRole={portalRole} userName={userName} userEmail={userEmail} userAvatar={userAvatar} onLogout={onLogout} mobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)}/>

      {/* Frame: viewport-sized panel with a 12px margin (decorative layer only) */}
      <div aria-hidden="true" className="fixed z-0 inset-0 lg:inset-y-5 lg:left-[calc(1.25rem+72px)] lg:right-5 rounded-[28px] lg:rounded-l-none bg-gradient-to-b from-white/45 to-white/25 backdrop-blur-3xl backdrop-saturate-150 shadow-[0_20px_50px_-20px_rgba(140,60,10,.45)] shadow-[0_20px_60px_-20px_rgba(0,0,0,.6)]"/>

      {/* Scroller: exactly the frame's size, so content scrolls under the box and nothing overflows it. */}
      <div className="app-scroll fixed z-10 inset-0 lg:inset-y-5 lg:left-[calc(1.25rem+72px)] lg:right-5 rounded-[28px] lg:rounded-l-none overflow-y-auto overflow-x-hidden">
        <div className="min-h-full flex flex-col">
          <Header pageTitle={pageTitle} breadcrumbs={breadcrumbs} userName={userName} userRole={portalRole} userAvatar={userAvatar} notificationCount={unread} onNotificationClick={() => setNotifOpen((o) => !o)} onMobileMenuToggle={() => setMobileSidebarOpen(true)} onLogout={onLogout}/>

          <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)}/>

          <main className={cn('portal-content flex-1 py-6 sm:py-8', contentClassName)}>
            {children}
          </main>
        </div>
      </div>
    </div>);
};
