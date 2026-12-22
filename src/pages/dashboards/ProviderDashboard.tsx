import React, { useState } from 'react';
import {
  BadgeCheck,
  Bell,
  Briefcase,
  Check,
  FileUp,
  Headset,
  ImagePlus,
  MapPin,
  Star,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { DashboardShell, type DashboardNavItem } from '../../components/layout/DashboardShell';
import { Modal, RatingStars, StatusBadge } from '../../components/ui/Primitives';
import { useBootstrap, useUpdateBooking } from '../../hooks/useOnitQueries';
import { useAuth } from '../../context/AuthContext';
import type { Booking } from '../../types';

export function ProviderDashboard() {
  const { data: db } = useBootstrap();
  const updateBooking = useUpdateBooking();
  const { pushToast } = useAuth();
  const [tab, setTab] = useState('jobs');

  const [otpModalBooking, setOtpModalBooking] = useState<Booking | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [beforeImg, setBeforeImg] = useState<string | undefined>();
  const [afterImg, setAfterImg] = useState<string | undefined>();
  const [kycFile, setKycFile] = useState<string>('Aadhaar_Verified_Front.pdf');

  const allBookings = db?.bookings ?? [];
  const tech = db?.technicians[0]; // Rajesh Sharma demo tech

  const newAlerts = allBookings.filter((b) => b.status === 'pending' || b.status === 'assigned');
  const myActiveJobs = allBookings.filter(
    (b) => b.status === 'accepted' || b.status === 'in_progress'
  );
  const myCompleted = allBookings.filter((b) => b.status === 'completed');

  const navItems: DashboardNavItem[] = [
    { id: 'jobs', label: 'New Job Alerts', icon: Bell, badge: newAlerts.length },
    { id: 'assigned', label: 'Active Jobs', icon: Briefcase, badge: myActiveJobs.length },
    { id: 'completed', label: 'Completed History', icon: Check },
    { id: 'earnings', label: 'Earnings & Payouts', icon: Wallet },
    { id: 'kyc', label: 'KYC & Skills', icon: FileUp },
    { id: 'areas', label: 'PIN Service Areas', icon: MapPin },
    { id: 'ratings', label: 'Ratings & Reviews', icon: Star },
    { id: 'profile', label: 'Profile & Support', icon: User },
  ];

  const handleAccept = async (b: Booking) => {
    await updateBooking.mutateAsync({
      id: b.id,
      payload: {
        status: 'accepted',
        technicianId: tech?.id,
        technicianName: tech?.name ?? 'Rajesh Sharma',
      },
    });
    pushToast('Job Accepted', `${b.ticketId} added to Active Jobs.`, 'success');
    setTab('assigned');
  };

  const handleReject = async (b: Booking) => {
    await updateBooking.mutateAsync({
      id: b.id,
      payload: { status: 'pending', technicianId: undefined, technicianName: undefined },
    });
    pushToast('Job Declined', `${b.ticketId} returned to dispatch queue.`);
  };

  const handleStartJob = async (b: Booking) => {
    await updateBooking.mutateAsync({ id: b.id, payload: { status: 'in_progress' } });
    pushToast('Job Started', `${b.ticketId} is now marked In Progress.`, 'success');
  };

  const handleVerifyComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpModalBooking) return;
    if (otpInput.trim() !== otpModalBooking.completionOtp) {
      pushToast(
        'Incorrect OTP',
        `Customer's OTP for this ticket is ${otpModalBooking.completionOtp} (demo hint).`,
        'error'
      );
      return;
    }
    await updateBooking.mutateAsync({
      id: otpModalBooking.id,
      payload: {
        status: 'completed',
        beforeImage: beforeImg,
        afterImage: afterImg,
      },
    });
    pushToast('Job Completed!', `OTP verified for ${otpModalBooking.ticketId}.`, 'success');
    setOtpModalBooking(null);
    setOtpInput('');
    setBeforeImg(undefined);
    setAfterImg(undefined);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'before' | 'after') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        target === 'before' ? setBeforeImg(reader.result) : setAfterImg(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <DashboardShell
      role="provider"
      portalTitle="Service Provider Portal"
      portalSubtitle="Accept jobs, verify completion OTP, upload before/after photos & track earnings."
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
    >
      {/* Earnings Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'This Month Earnings', value: `₹${(tech?.monthlyEarnings ?? 42600).toLocaleString()}` },
          { label: 'Total Lifetime Payout', value: `₹${(tech?.earningsTotal ?? 284500).toLocaleString()}` },
          { label: 'Completed Jobs', value: tech?.totalJobs ?? 642 },
          { label: 'Average Rating', value: `${tech?.rating.toFixed(1) ?? '4.9'} ★` },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-xs font-medium text-zinc-500">{k.label}</p>
            <p className="mt-1 text-xl font-extrabold text-[#0A0A0A]">{k.value}</p>
          </div>
        ))}
      </div>

      {tab === 'jobs' && (
        <div className="space-y-4">
          {newAlerts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">
              No pending job alerts right now. Create a booking from the homepage to see it appear live!
            </div>
          ) : (
            newAlerts.map((b) => (
              <div key={b.id} className="rounded-2xl border border-zinc-200 bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-teal-700">{b.ticketId}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <h4 className="text-base font-bold text-[#0A0A0A]">
                    {b.serviceName} — {b.serviceRequired}
                  </h4>
                  <p className="text-xs text-zinc-600 mt-1">{b.address} (PIN {b.pinCode})</p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Slot: {b.preferredDate} · {b.preferredTime} · Est. ₹{b.estimatedAmount}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleReject(b)}
                    className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-rose-50 hover:text-rose-600 transition"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                  <button
                    onClick={() => handleAccept(b)}
                    className="inline-flex items-center gap-1 rounded-xl bg-teal-600 hover:bg-teal-700 px-4 py-2 text-xs font-bold text-white transition"
                  >
                    <Check className="w-3.5 h-3.5" /> Accept Job
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'assigned' && (
        <div className="space-y-4">
          {myActiveJobs.map((b) => (
            <div key={b.id} className="rounded-2xl border border-teal-200 bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-teal-700">{b.ticketId}</span>
                  <StatusBadge status={b.status} />
                </div>
                <h4 className="text-base font-bold text-[#0A0A0A]">
                  {b.customerName} · {b.serviceName}
                </h4>
                <p className="text-xs text-zinc-600 mt-1">{b.address}</p>
                <p className="text-[11px] text-zinc-500 mt-1">
                  Demo OTP for verification: <span className="font-mono font-bold text-teal-700">{b.completionOtp}</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {b.status === 'accepted' && (
                  <button
                    onClick={() => handleStartJob(b)}
                    className="rounded-xl bg-[#0A0A0A] hover:bg-zinc-800 px-4 py-2 text-xs font-bold text-white transition"
                  >
                    Start Job
                  </button>
                )}
                <button
                  onClick={() => {
                    setOtpModalBooking(b);
                    setOtpInput('');
                  }}
                  className="rounded-xl bg-teal-600 hover:bg-teal-700 px-4 py-2 text-xs font-bold text-white transition"
                >
                  Complete via OTP
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'completed' && (
        <div className="space-y-3">
          {myCompleted.map((b) => (
            <div key={b.id} className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-xs font-bold text-teal-700">{b.ticketId}</p>
                <p className="text-sm font-bold text-[#0A0A0A]">{b.serviceName} · {b.customerName}</p>
                <p className="text-xs text-zinc-500">{b.preferredDate}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-extrabold text-[#0A0A0A]">₹{b.estimatedAmount}</p>
                <StatusBadge status="completed" />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'earnings' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#0A0A0A]">Recent Settlement Payouts</h3>
          {[
            { id: 'PAY-902', period: 'Dec 15 – Dec 21, 2026', amount: 12450, status: 'paid' },
            { id: 'PAY-881', period: 'Dec 08 – Dec 14, 2026', amount: 10800, status: 'paid' },
            { id: 'PAY-864', period: 'Dec 01 – Dec 07, 2026', amount: 9650, status: 'paid' },
          ].map((p) => (
            <div key={p.id} className="flex items-center justify-between border-b border-zinc-100 pb-3 last:border-0">
              <div>
                <p className="font-mono text-xs font-bold text-zinc-800">{p.id}</p>
                <p className="text-xs text-zinc-500">{p.period}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold">₹{p.amount.toLocaleString()}</span>
                <StatusBadge status={p.status} />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'kyc' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0A0A0A]">KYC Verification</h3>
              <StatusBadge status="verified" />
            </div>
            <p className="text-xs text-zinc-500">Current file: <span className="font-mono text-zinc-800">{kycFile}</span></p>
            <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-dashed border-teal-400 bg-teal-50/50 px-4 py-3 text-xs font-semibold text-teal-800 hover:bg-teal-50 transition">
              <FileUp className="w-4 h-4" />
              Upload Updated KYC Document
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setKycFile(f.name);
                    pushToast('KYC Uploaded', f.name, 'success');
                  }
                }}
              />
            </label>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <h3 className="text-base font-bold text-[#0A0A0A] mb-3">Registered Skills</h3>
            <div className="flex flex-wrap gap-2">
              {(tech?.skillCategories ?? []).map((sc) => (
                <span key={sc} className="inline-flex items-center gap-1 rounded-full bg-zinc-900 text-teal-300 px-3 py-1 text-xs font-semibold">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  {sc.replace(/-/g, ' ')}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'areas' && (
        <div className="flex flex-wrap gap-3">
          {(tech?.pinCodes ?? []).map((pin) => (
            <div key={pin} className="rounded-2xl border border-zinc-200 bg-white px-5 py-4 flex items-center gap-3">
              <MapPin className="w-4 h-4 text-teal-600" />
              <span className="font-mono text-base font-bold text-[#0A0A0A]">{pin}</span>
              <StatusBadge status="available" />
            </div>
          ))}
        </div>
      )}

      {tab === 'ratings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(db?.reviews ?? []).filter((r) => r.status === 'approved').slice(0, 4).map((r) => (
            <div key={r.id} className="rounded-2xl border border-zinc-200 bg-white p-5">
              <RatingStars rating={r.rating} />
              <p className="text-sm text-zinc-700 mt-2">“{r.message}”</p>
              <p className="text-xs text-zinc-400 mt-2">{r.customerName} · {r.date}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'profile' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 max-w-xl space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#0A0A0A] text-teal-400 font-bold text-lg flex items-center justify-center">
              RS
            </div>
            <div>
              <h3 className="text-lg font-bold">{tech?.name}</h3>
              <p className="text-xs text-zinc-500">{tech?.primarySkill} · {tech?.experienceYears} yrs exp</p>
            </div>
          </div>
          <div className="rounded-xl bg-teal-50/60 border border-teal-200 p-4 flex items-center gap-3 text-xs text-teal-900">
            <Headset className="w-5 h-5 text-teal-600 shrink-0" />
            Partner Support Desk: Call 9148236080 for dispatch escalations or spare-part claims.
          </div>
        </div>
      )}

      {/* OTP Completion + Before/After Image Modal */}
      <Modal
        open={Boolean(otpModalBooking)}
        onClose={() => setOtpModalBooking(null)}
        title="OTP-Based Job Completion"
        subtitle={otpModalBooking ? `${otpModalBooking.ticketId} · ${otpModalBooking.customerName}` : ''}
      >
        <form onSubmit={handleVerifyComplete} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1.5">
              Enter Customer 4-Digit Completion OTP
            </label>
            <input
              type="text"
              maxLength={4}
              required
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
              placeholder={`Demo hint: ${otpModalBooking?.completionOtp}`}
              className="w-full rounded-xl border border-zinc-200 px-4 py-3 font-mono text-lg tracking-[0.4em] text-center focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(['before', 'after'] as const).map((kind) => {
              const preview = kind === 'before' ? beforeImg : afterImg;
              return (
                <label
                  key={kind}
                  className="cursor-pointer rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-3 flex flex-col items-center justify-center gap-2 text-center hover:border-teal-500 transition"
                >
                  {preview ? (
                    <img src={preview} alt={kind} className="h-20 w-full object-cover rounded-lg" />
                  ) : (
                    <ImagePlus className="w-6 h-6 text-zinc-400" />
                  )}
                  <span className="text-[11px] font-semibold text-zinc-600 capitalize">
                    {kind} Service Photo
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handlePhotoUpload(e, kind)}
                  />
                </label>
              );
            })}
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 py-3 text-sm font-bold text-white transition"
          >
            Verify OTP & Mark Completed
          </button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
