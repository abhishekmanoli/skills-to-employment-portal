import React from 'react';
import { NavLink } from 'react-router-dom';
import { LogOut, X, Compass } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

/**
 * Sidebar. On desktop it is an icon rail (72px) that expands over the page when hovered;
 * on mobile it is a normal slide-in drawer with labels always visible.
 * The icon column sits at the same x-position in both states, so nothing jumps when it expands.
 */
export const Sidebar = ({ sections, portalRole = 'Student', userName = 'Aarav Sharma', userEmail = 'aarav.sharma@example.com', userAvatar, onLogout, mobileOpen = false, onMobileClose, }) => {
    // Labels fade in only while the rail is hovered or has keyboard focus inside it.
    const renderContent = (isRail) => {
        const reveal = isRail ? 'opacity-0 group-hover/rail:opacity-100 group-focus-within/rail:opacity-100 transition-opacity duration-200' : '';
        return (<div className={cn('flex flex-col h-full bg-white rounded-3xl shadow-card overflow-hidden select-none', isRail && 'lg:rounded-r-none')}>
      {/* Brand header: logo centred in the 72px rail */}
      <div className={cn('h-16 flex items-center justify-between border-b border-neutral-200/80 flex-shrink-0', isRail ? 'pl-[21px] pr-4' : 'px-4')}>
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-[30px] h-[30px] rounded-full bg-neutral-900 flex items-center justify-center text-white flex-shrink-0">
            <Compass className="w-4 h-4"/>
          </div>
          <div className={cn('flex items-center gap-2 whitespace-nowrap', reveal)}>
            <span className="font-bold text-xl tracking-tight text-neutral-900">SkillBridge</span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-700">{portalRole}</span>
          </div>
        </div>
        <button onClick={onMobileClose} className="lg:hidden w-7 h-7 rounded-md text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 flex items-center justify-center" aria-label="Close menu">
          <X className="w-4 h-4"/>
        </button>
      </div>

      {/* Navigation */}
      <nav className={cn('flex-1 overflow-y-auto overflow-x-hidden py-4 space-y-5', isRail ? 'px-[10px]' : 'px-2')}>
        {sections.map((section, sIdx) => (<div key={sIdx} className="space-y-1.5">
            {section.title && (<div className={cn('px-[18px] pb-1 text-[10px] font-semibold tracking-wider text-neutral-400 uppercase whitespace-nowrap', isRail && 'h-3 overflow-hidden', reveal)}>
                {section.title}
              </div>)}
            {section.items.map((item) => (<NavLink key={item.id} to={item.path} onClick={onMobileClose} title={item.label} aria-label={item.label} className={({ isActive }) => cn('relative flex items-center gap-3 h-12 rounded-2xl text-[15px] font-semibold transition-colors group whitespace-nowrap', isRail ? 'pl-[15px] pr-3' : 'px-3', isActive
                    ? 'bg-brand-50 text-brand-700 font-semibold [&>span:first-child]:!text-brand-600 after:absolute after:-right-[9px] after:top-1/2 after:-translate-y-1/2 after:w-[3px] after:h-6 after:rounded-full after:bg-brand-600'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900')}>
                <span className="w-[18px] h-[18px] flex-shrink-0 flex items-center justify-center text-neutral-500 group-hover:text-neutral-900 transition-colors">
                  {item.icon}
                </span>
                <span className={cn('flex-1 truncate', reveal)}>{item.label}</span>
                {item.badge !== undefined && (<span className={reveal}>
                    <Badge variant={item.badgeVariant || 'default'} size="xs">{item.badge}</Badge>
                  </span>)}
              </NavLink>))}
          </div>))}
      </nav>

      {/* User footer: avatar centred in the rail */}
      <div className="py-3 border-t border-neutral-200/80 flex-shrink-0">
        <div className={cn('flex items-center gap-3 h-11', isRail ? 'pl-[20px] pr-3' : 'px-4')}>
          <Avatar name={userName} src={userAvatar} size="sm" status="online"/>
          <div className={cn('flex-1 min-w-0 whitespace-nowrap', reveal)}>
            <p className="text-base font-bold text-neutral-900 truncate leading-tight">{userName}</p>
            <p className="text-[10px] text-neutral-500 truncate">{userEmail}</p>
          </div>
          {onLogout && (<button onClick={onLogout} className={cn('text-neutral-400 hover:text-status-error p-1.5 rounded-full hover:bg-neutral-100 transition-colors', reveal)} title="Sign out" aria-label="Sign out">
              <LogOut className="w-6 h-6" strokeWidth={2.4}/>
            </button>)}
        </div>
      </div>
    </div>);
    };
    return (<>
      {/* Desktop: 72px rail that expands over the page on hover */}
      <aside className="group/rail hidden lg:flex flex-col fixed inset-y-5 left-5 z-30 w-[72px] hover:w-72 focus-within:w-72 transition-[width] duration-200 ease-out ">
        {renderContent(true)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (<div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-neutral-900/20 backdrop-blur-xs transition-opacity" onClick={onMobileClose}/>
          <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-card z-10 animate-in slide-in-from-left duration-150">
            {renderContent(false)}
          </div>
        </div>)}
    </>);
};
