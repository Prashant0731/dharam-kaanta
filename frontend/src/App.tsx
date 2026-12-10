import { FC, useState, useEffect, useCallback } from 'react';
import { ViewName, ToastMessage } from './types';
import { getSettings, initializeStorage, isPinLocked, setPinLocked } from './services/storage';
import { usersApi } from './services/api';
import { unlockSystem } from './services/pinLock';
import { Topbar } from './components/Topbar';
import { Sidebar } from './components/Sidebar';
import { PinModal } from './components/Modal';
import { Toast } from './components/Toast';
import { LightboxModal } from './components/LightboxModal';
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

export const App: FC = () => {
  const [activeView, setActiveView] = useState<ViewName>('dashboard');
  const [settings, setSettings] = useState<ReturnType<typeof getSettings> | null>(null);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinError, setPinError] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [lightboxPhotos, setLightboxPhotos] = useState<LightboxPhoto[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);

  // Initialize storage and check PIN lock
  useEffect(() => {
    const init = async () => {
      await initializeStorage();
      const s = getSettings();
      setSettings(s);
      
      // Sync users from backend to localStorage settings.operators
      try {
        const backendUsers = await usersApi.getAll();
        if (backendUsers && backendUsers.length > 0) {
          const operatorNames = backendUsers.map(u => u.name);
          // Update settings with backend user names
          const updatedSettings = { ...s, operators: operatorNames };
          localStorage.setItem('dharam_kaanta_settings', JSON.stringify(updatedSettings));
          setSettings(updatedSettings);
        }
      } catch (err) {
        console.warn('Failed to sync users from backend:', err);
      }

      // Check if PIN lock is enabled and system is locked
      if (isPinLocked()) {
        setShowPinModal(true);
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
        setActiveView(view);
        localStorage.setItem('dharam_kaanta_active_view', view);
      }
    };
    window.addEventListener('dharam-kaanta-navigate', handleNavigate as EventListener);
    return () => window.removeEventListener('dharam-kaanta-navigate', handleNavigate as EventListener);
  }, []);

  // Handle view change
  const handleViewChange = useCallback((view: string) => {
    setActiveView(view as ViewName);
    localStorage.setItem('dharam_kaanta_active_view', view);
  }, []);

  // Handle logout - lock system
  const handleLogout = useCallback(() => {
    setPinLocked(true);
    setShowPinModal(true);
  }, []);

  // Handle operator change
  const handleOperatorChange = useCallback((name: string) => {
    const updated = getSettings();
    updated.activeOperator = name;
    localStorage.setItem('dharam_kaanta_settings', JSON.stringify(updated));
    setSettings({ ...updated });
  }, []);

  // Handle PIN unlock
  const handleUnlock = useCallback((pin: string) => {
    const s = getSettings();
    if (pin === s.pin) {
      unlockSystem();
      setShowPinModal(false);
      setPinError('');
      showToast('System unlocked.', 'success');
    } else {
      setPinError('Incorrect PIN. Try again.');
    }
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

  const ActiveViewComponent = viewComponents[activeView];

  return (
    <div className='app-container'>
      {/* PIN Lock Modal - Shows on startup if locked */}
      <PinModal
        isOpen={showPinModal}
        onUnlock={handleUnlock}
        error={pinError}
      />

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
        activeOperator={settings?.activeOperator || 'Operator 1'}
        onOperatorChange={handleOperatorChange}
        onLogout={handleLogout}
        onOpenSettings={handleOpenSettings}
        onOpenUsers={handleOpenUsers}
      />

      {/* Main App Shell - Only contains Sidebar and Main Content */}
      <div className='app-shell'>
        {/* Sidebar */}
        <Sidebar
          activeView={activeView}
          onViewChange={handleViewChange}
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



