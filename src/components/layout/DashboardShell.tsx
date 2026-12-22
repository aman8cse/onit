import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Bell,
  Home,
  LogOut,
  Menu,
  Plus,
  X,
  type LucideIcon,
} from 'lucide-react';
import { OnitLogo } from '../ui/OnitLogo';
import { CachePill } from '../ui/Primitives';
import { ROLE_ROUTES, useAuth } from '../../context/AuthContext';
import { useBootstrap } from '../../hooks/useOnitQueries';
import type { UserRole } from '../../types';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
}

const ALL_ROLES: Array<{ role: UserRole; label: string }> = [
  { role: 'customer', label: 'Customer Portal' },
  { role: 'client', label: 'Client / B2B' },
  { role: 'oem', label: 'OEM / Manufacturer' },
  { role: 'provider', label: 'Service Provider' },
  { role: 'admin', label: 'Super Admin' },
];

interface DashboardShellProps {
  role: UserRole;
  portalTitle: string;
  portalSubtitle: string;
  navItems: DashboardNavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  primaryAction?: { label: string; onClick: () => void };
  children: React.ReactNode;
}

export function DashboardShell({
  role,
  portalTitle,
  portalSubtitle,
  navItems,
  activeTab,
  onTabChange,
  primaryAction,
  children,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { userLabel, loginAs, logout } = useAuth();
  const { data: db, isFetching, isStale } = useBootstrap();
  const navigate = useNavigate();

  const unreadCount = (db?.notifications ?? []).filter((n) => !n.read).length;

  const handleRoleSwitch = (target: UserRole) => {
    loginAs(target);
    navigate(ROLE_ROUTES[target]);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0A0A0A] text-white">
      <div className="h-16 px-5 flex items-center justify-between border-b border-zinc-800/80">
        <Link to="/">
          <OnitLogo variant="dark" size="sm" />
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-zinc-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role indicator */}
      <div className="px-4 py-4 border-b border-zinc-800/80">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
          Active Workspace
        </p>
        <div className="rounded-xl bg-zinc-900/90 border border-zinc-800 px-3 py-2.5">
          <p className="text-xs font-bold text-teal-400">{portalTitle}</p>
          <p className="text-[11px] text-zinc-400 truncate mt-0.5">{userLabel}</p>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition ${
                active
                  ? 'bg-teal-500/15 text-teal-300 border border-teal-500/25'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-teal-400' : 'text-zinc-500'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-teal-400 text-[#0A0A0A]' : 'bg-zinc-800 text-zinc-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Demo Role Switcher */}
      <div className="px-4 py-3 border-t border-zinc-800/80 space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-zinc-500">
          <ArrowLeftRight className="w-3 h-3 text-teal-500" />
          Switch Demo Portal
        </div>
        <select
          value={role}
          onChange={(e) => handleRoleSwitch(e.target.value as UserRole)}
          className="w-full rounded-lg bg-zinc-900 border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-200 focus:border-teal-400 focus:outline-none"
        >
          {ALL_ROLES.map((r) => (
            <option key={r.role} value={r.role}>
              {r.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2 pt-1">
          <Link
            to="/"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 py-2 text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-700 transition"
          >
            <Home className="w-3.5 h-3.5" />
            Site
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 py-2 text-xs font-medium text-zinc-300 hover:text-rose-300 hover:border-rose-900 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Exit
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFB] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-64 h-full shadow-2xl"
            >
              {SidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-zinc-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#0A0A0A] truncate">
                {navItems.find((i) => i.id === activeTab)?.label ?? portalTitle}
              </h1>
              <p className="hidden sm:block text-xs text-zinc-500 truncate">{portalSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden md:block">
              <CachePill label="Query" isFetching={isFetching} isStale={isStale} />
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:text-[#0A0A0A] hover:bg-zinc-50 transition"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-[16px] rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center px-1">
                    {unreadCount}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 mt-2 w-80 rounded-2xl border border-zinc-200 bg-white shadow-xl p-3 z-50"
                  >
                    <p className="text-xs font-bold text-zinc-900 px-1 pb-2 border-b border-zinc-100">
                      Notifications
                    </p>
                    <div className="max-h-64 overflow-y-auto divide-y divide-zinc-100">
                      {(db?.notifications ?? []).slice(0, 5).map((n) => (
                        <div key={n.id} className="py-2.5 px-1">
                          <p className="text-xs font-semibold text-zinc-800">{n.title}</p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">{n.message}</p>
                          <p className="text-[10px] text-zinc-400 mt-1">{n.time}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {primaryAction && (
              <button
                onClick={primaryAction.onClick}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{primaryAction.label}</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
