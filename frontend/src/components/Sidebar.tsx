
import { FC } from 'react';
import {
  LayoutDashboard,
  Wrench,
  FileText,
  Search,
  Settings,
  Users,
  LogOut,
  Database,
} from 'lucide-react';
import { clsx } from 'clsx';
import { ViewName } from '../types';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  allowedViews: ViewName[];
}

const navItems = [
  { id: 'dashboard' as ViewName, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'working' as ViewName, label: 'Working Panel', icon: Wrench },
  { id: 'reports' as ViewName, label: 'Reports', icon: FileText },
  { id: 'search' as ViewName, label: 'Search', icon: Search },
  { id: 'settings' as ViewName, label: 'Settings', icon: Settings },
  { id: 'users' as ViewName, label: 'Users', icon: Users },
  { id: 'backup' as ViewName, label: 'Backup', icon: Database },
];

export const Sidebar: FC<SidebarProps> = ({ activeView, onViewChange, allowedViews }) => {
  // Filter nav items based on allowed views
  const filteredNavItems = navItems.filter(item => allowedViews.includes(item.id));

  return (
    <aside className='sidebar'>
      {filteredNavItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type='button'
            className={clsx('nav-btn', isActive && 'active')}
            onClick={() => onViewChange(item.id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon className='w-5 h-5 flex-shrink-0' />
            <span>{item.label}</span>
          </button>
        );
      })}
      {/* Logout button - always at bottom */}
      <button
        type='button'
        className='nav-btn'
        onClick={() => {
          // Trigger logout via window event
          window.dispatchEvent(new CustomEvent('dharam-kaanta-logout'));
        }}
      >
        <LogOut className='w-5 h-5 flex-shrink-0' />
        <span>Logout</span>
      </button>
    </aside>
  );
};

