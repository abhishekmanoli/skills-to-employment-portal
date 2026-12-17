import React from 'react';
import { cn } from '../../utils/cn';
export const Tabs = ({ tabs, activeTab, onChange, variant = 'pills', className, }) => {
    if (variant === 'underline') {
        return (<div className={cn('border-b border-neutral-200 flex gap-5 overflow-x-auto', className)}>
        {tabs.map((tab) => {
                const isActive = tab.id === activeTab;
                return (<button key={tab.id} onClick={() => onChange(tab.id)} className={cn('flex items-center gap-2 py-2.5 px-0.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap', isActive
                        ? 'border-brand-600 text-neutral-900 font-semibold'
                        : 'border-transparent text-neutral-500 hover:text-neutral-800')}>
              {tab.icon && <span className="w-3.5 h-3.5">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (<span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium', isActive ? 'bg-neutral-100 text-neutral-800' : 'bg-neutral-100 text-neutral-600')}>
                  {tab.badge}
                </span>)}
            </button>);
            })}
      </div>);
    }
    return (<div className={cn('inline-flex bg-white p-1 rounded-full gap-1 shadow-card', className)}>
      {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (<button key={tab.id} onClick={() => onChange(tab.id)} className={cn('flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-150 whitespace-nowrap', isActive
                    ? 'bg-neutral-900 text-white shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-brand-50')}>
            {tab.icon && <span className="w-3.5 h-3.5">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (<span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium', isActive ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-500')}>
                {tab.badge}
              </span>)}
          </button>);
        })}
    </div>);
};
