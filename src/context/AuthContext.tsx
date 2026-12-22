import React, { createContext, useCallback, useContext, useState } from 'react';
import type { UserRole } from '../types';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'error';
}

interface QuickBookState {
  open: boolean;
  serviceSlug?: string;
  pinCode?: string;
  prefillProblem?: string;
}

interface AuthContextValue {
  role: UserRole | null;
  userLabel: string;
  loginAs: (role: UserRole) => void;
  logout: () => void;
  toasts: ToastMessage[];
  pushToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  quickBook: QuickBookState;
  openQuickBook: (opts?: { serviceSlug?: string; pinCode?: string; prefillProblem?: string }) => void;
  closeQuickBook: () => void;
  chatOpen: boolean;
  setChatOpen: (v: boolean) => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  customer: 'Ananya Gupta',
  client: 'Skyline Retail Ventures',
  oem: 'Yale India Pvt. Ltd.',
  provider: 'Rajesh Sharma',
  admin: 'ONIT Super Admin',
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole | null>(() => {
    const saved = localStorage.getItem('onit_demo_role') as UserRole | null;
    return saved || null;
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [quickBook, setQuickBook] = useState<QuickBookState>({ open: false });
  const [chatOpen, setChatOpen] = useState(false);

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'default') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loginAs = useCallback(
    (nextRole: UserRole) => {
      setRole(nextRole);
      localStorage.setItem('onit_demo_role', nextRole);
      pushToast(`Signed in as ${ROLE_LABELS[nextRole]}`, `Role workspace: ${nextRole.toUpperCase()}`, 'success');
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    setRole(null);
    localStorage.removeItem('onit_demo_role');
    pushToast('Signed out', 'You can switch to any demo role anytime.');
  }, [pushToast]);

  const openQuickBook = useCallback(
    (opts?: { serviceSlug?: string; pinCode?: string; prefillProblem?: string }) => {
      setQuickBook({ open: true, ...opts });
    },
    []
  );

  const closeQuickBook = useCallback(() => {
    setQuickBook((prev) => ({ ...prev, open: false }));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        role,
        userLabel: role ? ROLE_LABELS[role] : 'Guest',
        loginAs,
        logout,
        toasts,
        pushToast,
        dismissToast,
        quickBook,
        openQuickBook,
        closeQuickBook,
        chatOpen,
        setChatOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export const ROLE_ROUTES: Record<UserRole, string> = {
  customer: '/dashboard/customer',
  client: '/dashboard/client',
  oem: '/dashboard/oem',
  provider: '/dashboard/provider',
  admin: '/dashboard/admin',
};
