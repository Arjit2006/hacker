import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { AdminPortal } from './components/AdminPortal';
import { AuthViews } from './components/AuthViews';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { OfflineIndicator } from './components/PWAStatusUI';
import { ToastProvider } from './components/ToastProvider';
import { UserDashboard } from './components/UserDashboard';
import { auth, firebaseInitError, testFirestoreConnection } from './lib/firebase';
import { AppView } from './types/env';

const GUEST_MODE_STORAGE_KEY = 'ecointel_guest_mode';

function readStoredGuestMode(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(GUEST_MODE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeStoredGuestMode(enabled: boolean): void {
  try {
    if (typeof window === 'undefined') return;
    if (enabled) {
      window.localStorage.setItem(GUEST_MODE_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(GUEST_MODE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}

function readInitialView(): AppView {
  if (readStoredGuestMode()) return 'dashboard';
  return 'landing';
}

export default function App() {
  const [guestMode, setGuestMode] = useState<boolean>(() => readStoredGuestMode());
  const [view, setView] = useState<AppView>(() => readInitialView());
  const [authReady, setAuthReady] = useState<boolean>(() => !auth || readStoredGuestMode());
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    void testFirestoreConnection();

    if (!auth) {
      setAuthReady(true);
      return;
    }

    const fallbackTimer = window.setTimeout(() => {
      setAuthReady(true);
    }, 2500);

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      window.clearTimeout(fallbackTimer);
      setUser(fbUser);
      if (fbUser) {
        writeStoredGuestMode(false);
        setGuestMode(false);
        try {
          const token = await fbUser.getIdToken();
          const res = await fetch('/api/admin/overview', {
            headers: { Authorization: `Bearer ${token}` },
          });
          setIsAdmin(res.ok);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });

    return () => {
      window.clearTimeout(fallbackTimer);
      unsub();
    };
  }, []);

  const handleSignOut = async () => {
    const wasGuestOnly = guestMode && !user;
    if (auth?.currentUser) {
      await signOut(auth);
    }
    writeStoredGuestMode(false);
    setIsAdmin(false);
    setGuestMode(false);
    setView(wasGuestOnly ? 'login' : 'landing');
  };

  const handleContinueAsGuest = () => {
    writeStoredGuestMode(true);
    setGuestMode(true);
    setView('dashboard');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F8F7] flex items-center justify-center">
        <div className="text-sm font-medium text-slate-600">Initializing EcoIntelligence...</div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <ToastProvider>
        <div className="min-h-screen overflow-x-hidden">
          {view === 'landing' && (
            <LandingPage
              onNavigate={setView}
              isAuthenticated={Boolean(user) || guestMode}
              isAdmin={isAdmin}
            />
          )}

          {(view === 'login' || view === 'register' || view === 'forgot-password' || view === 'admin-login') && (
            <AuthViews
              mode={view}
              firebaseInitError={firebaseInitError}
              onNavigate={setView}
              onContinueAsGuest={handleContinueAsGuest}
              onAuthSuccess={(adminPortal) => {
                if (adminPortal) {
                  setIsAdmin(true);
                  setView('admin');
                } else {
                  setView('dashboard');
                }
              }}
            />
          )}

          {view === 'dashboard' && (
            user || guestMode ? (
              <UserDashboard
                isAdmin={isAdmin}
                isGuest={guestMode && !user}
                onNavigate={setView}
                onSignOut={() => void handleSignOut()}
              />
            ) : (
              <AuthViews
                mode="login"
                firebaseInitError={firebaseInitError}
                onNavigate={setView}
                onContinueAsGuest={handleContinueAsGuest}
                onAuthSuccess={() => setView('dashboard')}
              />
            )
          )}

          {view === 'admin' && (
            user && isAdmin ? (
              <AdminPortal
                onNavigate={setView}
                onSignOut={() => void handleSignOut()}
              />
            ) : (
              <AuthViews
                mode="admin-login"
                firebaseInitError={firebaseInitError}
                onNavigate={setView}
                onContinueAsGuest={handleContinueAsGuest}
                onAuthSuccess={(ok) => {
                  if (ok) {
                    setIsAdmin(true);
                    setView('admin');
                  }
                }}
              />
            )
          )}
          {view !== 'dashboard' && <OfflineIndicator />}
        </div>
      </ToastProvider>
    </ErrorBoundary>
  );
}
