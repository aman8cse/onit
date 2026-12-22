import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Database, Info, Star, X } from 'lucide-react';
import type { BookingStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';

export function StatusBadge({ status }: { status: BookingStatus | string }) {
  const styles: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    assigned: 'bg-sky-50 text-sky-700 border-sky-200',
    accepted: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    in_progress: 'bg-teal-50 text-teal-700 border-teal-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-zinc-100 text-zinc-600 border-zinc-200',
    available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    busy: 'bg-amber-50 text-amber-700 border-amber-200',
    offline: 'bg-zinc-100 text-zinc-500 border-zinc-200',
    paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    overdue: 'bg-rose-50 text-rose-700 border-rose-200',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    verified: 'bg-teal-50 text-teal-700 border-teal-200',
    open: 'bg-amber-50 text-amber-700 border-amber-200',
    investigating: 'bg-sky-50 text-sky-700 border-sky-200',
    resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  const labels: Record<string, string> = {
    in_progress: 'In Progress',
    non_warranty: 'Non-Warranty',
  };

  const cls = styles[status] ?? 'bg-zinc-100 text-zinc-700 border-zinc-200';
  const label = labels[status] ?? status.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${cls}`}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          ['available', 'completed', 'approved', 'paid', 'verified', 'resolved', 'in_progress'].includes(status)
            ? 'bg-current'
            : 'bg-current opacity-60'
        }`}
      />
      {label}
    </span>
  );
}

export function RatingStars({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${dim} ${
            i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-zinc-200'
          }`}
        />
      ))}
    </div>
  );
}

export function CachePill({
  label = 'API Cache',
  isFetching = false,
  isStale = false,
  latencyMs,
}: {
  label?: string;
  isFetching?: boolean;
  isStale?: boolean;
  latencyMs?: number;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-mono text-zinc-600 shadow-xs">
      <Database className="w-3 h-3 text-teal-600" />
      <span>{label}:</span>
      <span className={`font-semibold ${isFetching ? 'text-cyan-600' : isStale ? 'text-amber-600' : 'text-teal-700'}`}>
        {isFetching ? 'syncing…' : isStale ? 'stale' : 'cached'}
      </span>
      {typeof latencyMs === 'number' && !isFetching && (
        <span className="text-zinc-400">· {latencyMs}ms</span>
      )}
    </span>
  );
}

export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-2xl border border-zinc-100 bg-white p-5 ${className}`}>
      <div className="h-4 w-1/3 rounded bg-zinc-200/80" />
      <div className="mt-3 h-3 w-full rounded bg-zinc-100" />
      <div className="mt-2 h-3 w-2/3 rounded bg-zinc-100" />
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-[3px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full ${maxWidth} max-h-[90vh] overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl flex flex-col`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-100 px-6 py-4">
              <div>
                <h3 className="text-lg font-bold tracking-tight text-[#0A0A0A]">{title}</h3>
                {subtitle && <p className="mt-0.5 text-sm text-zinc-500">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useAuth();
  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 32, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.96 }}
            className="pointer-events-auto relative overflow-hidden flex items-start gap-3 rounded-xl border border-zinc-800 bg-[#0A0A0A] px-4 py-3 text-white shadow-xl"
          >
            {t.variant === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-teal-400 mt-0.5 shrink-0" />
            ) : t.variant === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-tight">{t.title}</p>
              {t.description && <p className="text-xs text-zinc-400 mt-0.5">{t.description}</p>}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-zinc-500 hover:text-white transition"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 3.7, ease: 'linear' }}
              className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-teal-400"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
