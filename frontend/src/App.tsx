
import { FC, useState, useEffect, useCallback } from 'react';
import { ViewName, ToastMessage, UserRole, User } from './types';
import { getSettings, initializeStorage } from './services/storage';
import { usersApi } from './services/api';
import { unlockSystem } from './services/pinLock';
import { Topbar } from './components/Topbar';
import { Sidebar } from './components/Sidebar';
import { Toast } from './components/Toast';
import { LightboxModal } from './components/LightboxModal';
import { LoginPage } from './components/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { WorkingPage } from './pages/WorkingPage';
import { ReportsPage } from './pages/ReportsPage';
import { SearchPage } from './pages/SearchPage';
import { SettingsPage } from './pages/SettingsPage';
import { BackupPage } from './pages/BackupPage';
import './index.css';

const viewComponents: Record<ViewName, FC> = {
  dashboard: DashboardPage,
  working: WorkingPage,
  reports: ReportsPage,
  search: SearchPage,
  settings: SettingsPage,
  users: SettingsPage, // Users view goes to Settings page (users tab)
  backup: BackupPage,
};

// Lightbox photo type
interface LightboxPhoto {
  label: string;
  src: string;
}

// Role-based navigation permissions
const getAllowedViews = (role: UserRole): ViewName[] => {
  switch (role) {
    case 'admin':
      return ['dashboard', 'working', 'reports', 'search', 'settings', 'users', 'backup'];
    case 'operator':
      return ['dashboard', 'working', 'reports', 'search'];
    case 'viewer':
      return ['dashboard', 'reports', 'search'];
    default:
      return ['dashboard'];
  }
};

export const App: FC = () => {
  const [activeView, setActiveView] = useState<ViewName>('dashboard');
  const [settings, setSettings] = useState<ReturnType<typeof getSettings> | null>(null);
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);
  const [showLoginPage, setShowLoginPage] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [lightboxPhotos, setLightboxPhotos] = useState<LightboxPhoto[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);

  // Initialize storage and sync users from backend
  useEffect(() => {
    const init = async () => {
      await initializeStorage();
      const s = getSettings();
      setSettings(s);
      
      // Sync users from backend to localStorage settings.operators
      try {
        const backendUsers = await usersApi.getAll();
        if (backendUsers && backendUsers.length > 0) {
            const operatorNames = backendUsers.map((u: User) => u.name);
          // Update settings with backend user names
          const updatedSettings = { ...s, operators: operatorNames };
          localStorage.setItem('dharam_kaanta_settings', JSON.stringify(updatedSettings));
          setSettings(updatedSettings);
        }
      } catch (err) {
        console.warn('Failed to sync users from backend:', err);
      }
      
      setIsInitialized(true);
    };
    init();
  }, []);

  // Sync settings when localStorage changes (from SettingsPage or other tabs)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'dharam_kaanta_settings' && e.newValue) {
        try {
          const newSettings = JSON.parse(e.newValue);
          setSettings(newSettings);
        } catch {
          // Ignore parse errors
        }
      }
    };
    // Also listen for custom event from SettingsPage (same tab)
    const handleCustomEvent = (e: CustomEvent) => {
      const newSettings = e.detail;
      setSettings(newSettings);
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('dharam-kaanta-settings-updated', handleCustomEvent as EventListener);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('dharam-kaanta-settings-updated', handleCustomEvent as EventListener);
    };
  }, []);

  // Handle navigation events from other components
  useEffect(() => {
    const handleNavigate = (e: CustomEvent) => {
      const view = e.detail as ViewName;
      if (view && viewComponents[view]) {
        // Check if user has permission to access this view
        if (loggedInUser) {
          const allowedViews = getAllowedViews(loggedInUser.role);
          if (allowedViews.includes(view)) {
            setActiveView(view);
            localStorage.setItem('dharam_kaanta_active_view', view);
          }
        }
      }
    };
    window.addEventListener('dharam-kaanta-navigate', handleNavigate as EventListener);
    return () => window.removeEventListener('dharam-kaanta-navigate', handleNavigate as EventListener);
  }, [loggedInUser]);

  // Handle view change with permission check
  const handleViewChange = useCallback((view: string) => {
    const targetView = view as ViewName;
    if (loggedInUser) {
      const allowedViews = getAllowedViews(loggedInUser.role);
      if (allowedViews.includes(targetView)) {
        setActiveView(targetView);
        localStorage.setItem('dharam_kaanta_active_view', targetView);
      } else {
        showToast('Access denied. You do not have permission to access this page.', 'error');
      }
    }
  }, [loggedInUser]);

  // Handle logout - show login page again
  const handleLogout = useCallback(() => {
    setLoggedInUser(null);
    setShowLoginPage(true);
    setActiveView('dashboard');
    showToast('Logged out successfully.', 'success');
  }, []);

  // Handle successful login
  const handleLogin = useCallback((user: User) => {
    setLoggedInUser(user);
    setShowLoginPage(false);
    unlockSystem();
    showToast('Welcome, ' + (user.name.split(" (")[0] || user.name), 'success');
    // Store user in localStorage for ReportsPage admin check
    localStorage.setItem('dharam_kaanta_user', JSON.stringify(user));
    
    // Navigate to default view based on role
    const allowedViews = getAllowedViews(user.role);
    if (allowedViews.length > 0) {
      setActiveView(allowedViews[0]);
      localStorage.setItem('dharam_kaanta_active_view', allowedViews[0]);
    }
  }, []);

  // Handle operator change
  const handleOperatorChange = useCallback((name: string) => {
    const updated = getSettings();
    updated.activeOperator = name;
    localStorage.setItem('dharam_kaanta_settings', JSON.stringify(updated));
    setSettings({ ...updated });
  }, []);

  // Toast system
  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  // Open lightbox
  const openLightbox = useCallback((photos: LightboxPhoto[], index: number) => {
    setLightboxPhotos(photos);
    setLightboxIndex(index);
    setShowLightbox(true);
  }, []);

  // Close lightbox
  const closeLightbox = useCallback(() => {
    setShowLightbox(false);
    setLightboxPhotos([]);
    setLightboxIndex(0);
  }, []);

  // Make showToast and openLightbox globally available for services
  useEffect(() => {
    (window as any).showToast = showToast;
    (window as any).openLightbox = openLightbox;
  }, [showToast, openLightbox]);

  // Handle logout event from Sidebar
  useEffect(() => {
    const handleLogoutEvent = () => {
      handleLogout();
    };
    window.addEventListener('dharam-kaanta-logout', handleLogoutEvent);
    return () => window.removeEventListener('dharam-kaanta-logout', handleLogoutEvent);
  }, [handleLogout]);

  // Handlers for topbar dropdown
  const handleOpenSettings = useCallback(() => {
    handleViewChange('settings');
  }, [handleViewChange]);

  const handleOpenUsers = useCallback(() => {
    handleViewChange('users'); // Go to Users view (Settings page)
  }, [handleViewChange]);

  if (!isInitialized) {
    return (
      <div className='min-h-screen flex items-center justify-center' style={{ background: 'var(--bg-page)' }}>
        <div className='animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent' />
      </div>
    );
  }

  // Show LoginPage if not logged in
  if (showLoginPage || !loggedInUser) {
    return (
      <div className='app-container'>
        <LoginPage onLogin={handleLogin} />
      </div>
    );
  }

  const ActiveViewComponent = viewComponents[activeView];
  const allowedViews = getAllowedViews(loggedInUser.role);

  return (
    <div className='app-container'>
      {/* Lightbox Modal */}
      <LightboxModal
        isOpen={showLightbox}
        onClose={closeLightbox}
        photos={lightboxPhotos}
        initialIndex={lightboxIndex}
      />

      {/* Topbar - Outside app-shell per reference HTML */}
              <Topbar
          operators={settings?.operators || []}
          activeOperator={settings?.activeOperator || loggedInUser?.name || ''}
          onOperatorChange={handleOperatorChange}
          onLogout={handleLogout}
          onOpenSettings={allowedViews.includes('settings') ? handleOpenSettings : undefined}
          onOpenUsers={allowedViews.includes('users') ? handleOpenUsers : undefined}
          settings={settings}
          loggedInUser={loggedInUser}
        />


      {/* Main App Shell - Only contains Sidebar and Main Content */}
      <div className='app-shell'>
        {/* Sidebar */}
        <Sidebar
          activeView={activeView}
          onViewChange={handleViewChange}
          allowedViews={allowedViews}
        />

        {/* Main Content */}
        <main className='main-content'>
          <ActiveViewComponent />
        </main>
      </div>

      {/* Toast Container */}
      <div className='toast-container' role='region' aria-label='Notifications'>
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
          />
        ))}
      </div>
    </div>
  );
};

export default App;




