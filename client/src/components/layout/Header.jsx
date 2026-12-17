import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, Search, User, LogOut, ExternalLink } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Dropdown } from '../ui/Dropdown';
export const Header = ({ pageTitle, breadcrumbs, userName = 'Aarav Sharma', userRole = 'Student', userAvatar, onMobileMenuToggle, notificationCount = 0, onSearchChange, searchPlaceholder = 'Search skills, jobs, applications...', onNotificationClick, onLogout, }) => {
    const navigate = useNavigate();
    // Where "My Profile" goes for each portal (admins have no profile page, so they get none).
    const profilePath = { student: '/student/profile', employer: '/employer/company' }[String(userRole).toLowerCase()];
    const userMenuItems = [
        ...(profilePath ? [{
                id: 'profile',
                label: String(userRole).toLowerCase() === 'employer' ? 'Company Profile' : 'My Profile',
                icon: <User className="w-3.5 h-3.5"/>,
                onClick: () => navigate(profilePath),
            }] : []),
        {
            id: 'docs',
            label: 'Help & Learning Library',
            icon: <ExternalLink className="w-3.5 h-3.5"/>,
            onClick: () => navigate('/learn'),
        },
        {
            id: 'divider-2',
            label: '',
            divider: true,
        },
        {
            id: 'logout',
            label: 'Sign Out',
            icon: <LogOut className="w-3.5 h-3.5"/>,
            danger: true,
            onClick: onLogout,
        },
    ];
    return (<header className="h-16 bg-white/10 backdrop-blur-xl lg:rounded-tr-[28px] sticky top-0 z-20 portal-header-content flex items-center justify-between w-full">
      {/* Left: Mobile hamburger & breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button onClick={onMobileMenuToggle} type="button" className="lg:hidden p-1.5 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors" aria-label="Open sidebar">
          <Menu className="w-4 h-4"/>
        </button>

        <div className="flex flex-col truncate">
          {breadcrumbs && breadcrumbs.length > 0 ? (<div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
              {breadcrumbs.map((b, idx) => (<React.Fragment key={idx}>
                  {idx > 0 && <span>/</span>}
                  <span className={idx === breadcrumbs.length - 1 ? 'font-medium text-neutral-700' : ''}>
                    {b.label}
                  </span>
                </React.Fragment>))}
            </div>) : null}
          {pageTitle && (<h1 className="text-sm sm:text-base font-semibold text-neutral-900 tracking-tight truncate">
              {pageTitle}
            </h1>)}
        </div>
      </div>

      {/* Middle: Minimal Quick Search */}
      <div className="hidden md:flex items-center flex-1 max-w-xl mx-6">
        <div className="relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none"/>
          <input type="text" placeholder={searchPlaceholder} onChange={(e) => onSearchChange?.(e.target.value)} className="w-full bg-white shadow-card focus:ring-2 focus:ring-brand-600/30 text-sm rounded-full pl-10 pr-12 py-2.5 border border-neutral-200 focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 outline-none transition-colors"/>
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center text-[10px] font-mono text-neutral-400 bg-white px-1 py-0.2 rounded border border-neutral-200">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-2">
        <button onClick={onNotificationClick} type="button" className="relative p-1.5 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors" title="Notifications">
          <Bell className="w-4 h-4"/>
          {notificationCount > 0 && (<span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-orange-600"/>)}
        </button>

        <div className="h-4 w-px bg-neutral-200 mx-1 hidden sm:block"/>

        {/* User Profile Dropdown */}
        <Dropdown align="right" trigger={<div className="flex items-center gap-2 p-1 rounded-md hover:bg-neutral-50 transition-colors">
              <Avatar name={userName} src={userAvatar} size="sm" status="online"/>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-medium text-neutral-900 leading-tight">
                  {userName}
                </span>
                <span className="text-[10px] text-neutral-500 leading-tight">
                  {userRole}
                </span>
              </div>
            </div>} items={userMenuItems}/>
      </div>
    </header>);
};
