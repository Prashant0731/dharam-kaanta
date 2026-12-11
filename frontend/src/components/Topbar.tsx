import { FC, useState, useEffect, useRef } from 'react';
import { Scale, User, LogOut, ChevronDown, Settings, Users } from 'lucide-react';
import { clsx } from 'clsx';
import { Settings as SettingsType } from '../types';


interface TopbarProps {
  activeOperator: string;
  onOperatorChange: (name: string) => void;
  onLogout: () => void;
  onOpenSettings?: () => void;
  onOpenUsers?: () => void;
  operators: string[];
  settings?: SettingsType | null;
  loggedInUser?: { name: string; role: string } | null;
}

export const Topbar: FC<TopbarProps> = ({ activeOperator, onOperatorChange, onLogout, onOpenSettings, onOpenUsers, operators, settings, loggedInUser }) => {
  const [clock, setClock] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Update live clock every second
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];
      const timeStr = now.toLocaleTimeString('en-IN', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit',
        hour12: false 
      });
      setClock(dateStr + ' | ' + timeStr);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOperatorSelect = (name: string) => {
    onOperatorChange(name);
    setDropdownOpen(false);
  };

  // Display the active operator for creating entries
  // For admin users, show their name when no specific operator is selected (default "Operator 1")
  // For operators/viewers, always show the activeOperator
  const isDefaultOperator = activeOperator === "Operator 1";
  const displayName = (loggedInUser?.role === "admin" && isDefaultOperator) 
    ? (loggedInUser.name || activeOperator) 
    : activeOperator;

  return (
    <header className='topbar'>
      <div className='topbar-left'>
        <div className='brand-badge'>
          {settings?.logo ? (
            <img src={settings.logo} alt='Logo' style={{width: 32, height: 32, objectFit: 'contain'}} />
          ) : (
            <Scale className='w-7 h-7 text-white' />
          )}
        </div>
        <div className='brand-text'>
          <h1>Dharam Kaanta</h1>
          <p>Weighbridge Management System</p>
        </div>
      </div>
      <div className='topbar-right'>
        <div className='header-clock' id='liveClock'>
          {clock}
        </div>
        
        <div className='operator-wrap' ref={dropdownRef}>
          <button 
            className='operator-btn'
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-expanded={dropdownOpen}
            aria-haspopup='listbox'
          >
            <User className='w-4 h-4' />
            <span>{displayName}</span>
            <ChevronDown className={clsx('w-4 h-4 transition-transform', dropdownOpen && 'rotate-180')} />
          </button>
          
          <div className={clsx('operator-dropdown', dropdownOpen && 'open')} role='listbox'>
            <div className='dropdown-head'>Active Operator</div>
            {operators.map((op) => (
              <button
                key={op}
                className='dropdown-item'
                role='option'
                aria-selected={op === activeOperator}
                onClick={() => handleOperatorSelect(op)}
              >
                <span>{op}</span>
                {op === activeOperator && <span className='text-blue-600 font-bold'>\u2713</span>}
              </button>
            ))}
            {onOpenSettings && (
              <>
                <hr className='my-1 border-border-soft' />
                <button
                  type='button'
                  className='dropdown-item'
                  onClick={() => { onOpenSettings(); setDropdownOpen(false); }}
                >
                  <span className='flex items-center gap-2'>
                    <Settings className='w-4 h-4' />
                    Settings
                  </span>
                </button>
              </>
            )}
            {onOpenUsers && (
              <>
                <hr className='my-1 border-border-soft' />
                <button
                  type='button'
                  className='dropdown-item'
                  onClick={() => { onOpenUsers(); setDropdownOpen(false); }}
                >
                  <span className='flex items-center gap-2'>
                    <Users className='w-4 h-4' />
                    Users
                  </span>
                </button>
              </>
            )}
            <>
              <hr className='my-1 border-border-soft' />
              <button
                type='button'
                className='dropdown-item'
                onClick={() => { onLogout(); setDropdownOpen(false); }}
              >
                <span className='flex items-center gap-2'>
                  <User className='w-4 h-4' />
                  Switch Role
                </span>
              </button>
            </>
          </div>
        </div>

        <button 
          className='topbar-logout-btn'
          onClick={onLogout}
          aria-label='Logout'
          title='Logout'
        >
          <LogOut className='w-5 h-5' />
        </button>
      </div>
    </header>
  );
};
