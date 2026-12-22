import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Cpu,
  RotateCcw,
  Shield,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { ROLE_ROUTES, useAuth } from '../context/AuthContext';
import { onitApi } from '../api/services';
import { queryClient } from '../hooks/useOnitQueries';
import type { UserRole } from '../types';

const PORTALS: Array<{
  role: UserRole;
  title: string;
  subtitle: string;
  demoIdentity: string;
  icon: React.ComponentType<{ className?: string }>;
  highlights: string[];
}> = [
  {
    role: 'customer',
    title: 'Customer Login',
    subtitle: 'For individuals booking home and personal services.',
    demoIdentity: 'Ananya Gupta · +91 9876543210',
    icon: UserCheck,
    highlights: ['Track live ticket & OTP', 'Re-book past orders', 'Post verified reviews'],
  },
  {
    role: 'client',
    title: 'Client Login (Corporate / B2B)',
    subtitle: 'For corporate clients, distributors, dealers & business teams.',
    demoIdentity: 'Skyline Retail Ventures · 4 Sites',
    icon: Building2,
    highlights: ['Bulk booking & sites', 'Invoices & payment status', 'Complaint tracking'],
  },
  {
    role: 'oem',
    title: 'OEMs & Manufacturers Login',
    subtitle: 'For brands needing installation, repair & after-sales support.',
    demoIdentity: 'Yale India Pvt. Ltd.',
    icon: Cpu,
    highlights: ['Warranty / Non-warranty', 'Parts & material logs', 'TAT & MIS reports'],
  },
  {
    role: 'provider',
    title: 'Service Providers Login',
    subtitle: 'For registered technicians, freelancers & service partners.',
    demoIdentity: 'Rajesh Sharma · AC & HVAC',
    icon: Wrench,
    highlights: ['Accept / Reject jobs', 'OTP job completion', 'Earnings & KYC status'],
  },
];

export function LoginPage() {
  const [params] = useSearchParams();
  const initialRole = (params.get('role') as UserRole) || 'customer';
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [identifier, setIdentifier] = useState('demo@onitservices.in');
  const [otp, setOtp] = useState('1234');
  const { loginAs, pushToast } = useAuth();
  const navigate = useNavigate();

  const enterPortal = (role: UserRole) => {
    loginAs(role);
    navigate(ROLE_ROUTES[role]);
  };

  const handleReset = async () => {
    await onitApi.resetAll();
    queryClient.invalidateQueries();
    pushToast('Demo Data Reset', 'All bookings, reviews, services & vlogs restored.', 'success');
  };

  return (
    <div className="min-h-[85vh] bg-[#F8FAFB] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
            Role-Based Access Demo
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A0A0A]">
            Choose your OniT portal.
          </h1>
          <p className="mt-2 text-sm sm:text-base text-zinc-600">
            Four dedicated login experiences plus centralized Super Admin control. Click any card for instant 1-click demo access.
          </p>
        </div>

        {/* 4 Primary Login Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {PORTALS.map((p) => {
            const Icon = p.icon;
            const active = selectedRole === p.role;
            return (
              <motion.div
                key={p.role}
                whileHover={{ y: -3 }}
                onClick={() => setSelectedRole(p.role)}
                className={`cursor-pointer rounded-2xl border p-5 flex flex-col justify-between transition ${
                  active
                    ? 'border-teal-600 bg-white shadow-[0_14px_32px_-12px_rgba(13,148,136,0.28)] ring-1 ring-teal-500'
                    : 'border-zinc-200 bg-white hover:border-zinc-300'
                }`}
              >
                <div>
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition ${
                      active ? 'bg-teal-600 text-white' : 'bg-[#0A0A0A] text-teal-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-[#0A0A0A] leading-snug">{p.title}</h2>
                  <p className="mt-1.5 text-xs text-zinc-500 leading-relaxed">{p.subtitle}</p>
                  <ul className="mt-4 space-y-1.5">
                    {p.highlights.map((h) => (
                      <li key={h} className="text-[11px] font-medium text-zinc-700 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    enterPortal(p.role);
                  }}
                  className={`mt-5 w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                    active
                      ? 'bg-teal-600 hover:bg-teal-700 text-white'
                      : 'bg-zinc-900 hover:bg-teal-700 text-white'
                  }`}
                >
                  Enter Demo
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Interactive Form + Super Admin Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl border border-zinc-200 bg-white p-6">
            <h3 className="text-sm font-bold text-[#0A0A0A] mb-1">
              Sign in to <span className="text-teal-700 uppercase">{selectedRole}</span> portal
            </h3>
            <p className="text-xs text-zinc-500 mb-4">
              Simulated OTP / password authentication — any demo credentials work immediately.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                enterPortal(selectedRole);
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Mobile or email"
                className="sm:col-span-1 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
              />
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="OTP / Passcode"
                className="sm:col-span-1 rounded-xl border border-zinc-200 px-3.5 py-2.5 font-mono text-sm focus:border-teal-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#0A0A0A] hover:bg-teal-700 px-4 py-2.5 text-sm font-bold text-white transition"
              >
                Continue →
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#0A0A0A] text-white p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/15 border border-teal-500/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-300">
                  <Shield className="w-3 h-3" /> Central Control
                </span>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white transition"
                  title="Reset demo localStorage data"
                >
                  <RotateCcw className="w-3 h-3" /> Reset Data
                </button>
              </div>
              <h3 className="text-lg font-bold">Super Admin Dashboard</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Full RBAC console for bookings, services CRUD, PIN coverage, review approvals, vlogs, notifications & website CMS.
              </p>
            </div>
            <button
              onClick={() => enterPortal('admin')}
              className="mt-5 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#0A0A0A] py-2.5 text-xs font-bold transition"
            >
              Launch Super Admin Console
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-zinc-500 mt-8">
          <Link to="/" className="hover:text-teal-700 font-medium underline underline-offset-4">
            ← Return to Public Storefront
          </Link>
        </p>
      </div>
    </div>
  );
}
