import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
  Compass,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: string | number;
  badgeVariant?: 'default' | 'brand' | 'accent' | 'success' | 'warning' | 'danger';
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

export interface SidebarProps {
  sections: NavSection[];
  portalRole?: 'Student' | 'Employer' | 'Admin' | 'Guest';
  userName?: string;
  userEmail?: string;
  userAvatar?: string;
  onLogout?: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sections,
  portalRole = 'Student',
  userName = 'Alex Morgan',
  userEmail = 'alex.morgan@university.edu',
  userAvatar,
  onLogout,
  mobileOpen = false,
  onMobileClose,
  collapsed: externalCollapsed,
  onToggleCollapse: externalToggleCollapse,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;
  const toggleCollapse = externalToggleCollapse || (() => setInternalCollapsed(!internalCollapsed));

  const content = (
    <div className="flex flex-col h-full bg-white border-r border-neutral-200 select-none">
      {/* Brand Header */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-neutral-200/80 flex-shrink-0">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-7 h-7 rounded-lg bg-neutral-900 flex items-center justify-center text-white flex-shrink-0 shadow-2xs">
            <Compass className="w-4 h-4" />
          </div>
          {!isCollapsed && (
            <div className="flex items-center gap-2 truncate">
              <span className="font-semibold text-sm tracking-tight text-neutral-900 truncate">
                SkillBridge
              </span>
              <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-neutral-100 text-neutral-600 border border-neutral-200/80">
                {portalRole}
              </span>
            </div>
          )}
        </div>

        {/* Desktop Collapse Toggle */}
        <button
          onClick={toggleCollapse}
          className="hidden lg:flex w-6 h-6 rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 items-center justify-center transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>

        {/* Mobile Close Button */}
        <button
          onClick={onMobileClose}
          className="lg:hidden w-7 h-7 rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-5">
        {sections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-0.5">
            {section.title && !isCollapsed && (
              <div className="px-2.5 pb-1 text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                {section.title}
              </div>
            )}
            {section.items.map((item) => (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={onMobileClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors group',
                    isActive
                      ? 'bg-neutral-100 text-neutral-900 font-semibold'
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900',
                    isCollapsed && 'justify-center px-1.5'
                  )
                }
                title={isCollapsed ? item.label : undefined}
              >
                <span className="w-4 h-4 flex-shrink-0 flex items-center justify-center text-neutral-500 group-hover:text-neutral-900 transition-colors">
                  {item.icon}
                </span>

                {!isCollapsed && (
                  <span className="flex-1 truncate">{item.label}</span>
                )}

                {!isCollapsed && item.badge !== undefined && (
                  <Badge variant={item.badgeVariant || 'default'} size="xs">
                    {item.badge}
                  </Badge>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </div>

      {/* User Footer Profile */}
      <div className="p-2 border-t border-neutral-200/80 flex-shrink-0 bg-neutral-50/50">
        <div
          className={cn(
            'flex items-center gap-2.5 p-1.5 rounded-lg transition-colors hover:bg-neutral-100/70',
            isCollapsed && 'justify-center p-1'
          )}
        >
          <Avatar name={userName} src={userAvatar} size="sm" status="online" />
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-neutral-900 truncate">
                {userName}
              </p>
              <p className="text-[10px] text-neutral-500 truncate">{userEmail}</p>
            </div>
          )}
          {!isCollapsed && onLogout && (
            <button
              onClick={onLogout}
              className="text-neutral-400 hover:text-status-error p-1 rounded-md hover:bg-white transition-colors"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 transition-all duration-200 ease-in-out',
          isCollapsed ? 'w-16' : 'w-56'
        )}
      >
        {content}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-neutral-900/20 backdrop-blur-xs transition-opacity"
            onClick={onMobileClose}
          />
          <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-card z-10 animate-in slide-in-from-left duration-150">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
