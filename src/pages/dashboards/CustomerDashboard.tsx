import React, { useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Headset,
  MapPin,
  Navigation,
  RefreshCw,
  Star,
  Ticket,
  User,
  XCircle,
} from 'lucide-react';
import { DashboardShell, type DashboardNavItem } from '../../components/layout/DashboardShell';
import { Modal, RatingStars, StatusBadge } from '../../components/ui/Primitives';
import {
  useBootstrap,
  useCreateComplaint,
  useCreateReview,
  useUpdateBooking,
} from '../../hooks/useOnitQueries';
import { useAuth } from '../../context/AuthContext';
import type { Booking } from '../../types';

const TRACK_STEPS = [
  { key: 'pending', label: 'Booked' },
  { key: 'assigned', label: 'Tech Assigned' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'OTP Verified' },
];

export function CustomerDashboard() {
  const { data: db } = useBootstrap();
  const { openQuickBook, pushToast } = useAuth();
  const updateBooking = useUpdateBooking();
  const createReview = useCreateReview();
  const createComplaint = useCreateComplaint();

  const [tab, setTab] = useState('active');
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewMessage, setReviewMessage] = useState('');
  const [complaintText, setComplaintText] = useState('');
  const [complaintTicket, setComplaintTicket] = useState('ONIT-2026-1042');

  const allBookings = useMemo(() => db?.bookings ?? [], [db?.bookings]);
  const customerBookings = useMemo(
    () => allBookings.filter((b) => b.source === 'customer' || b.source === 'qr' || b.customerName === 'Ananya Gupta'),
    [allBookings]
  );

  const activeOrders = customerBookings.filter((b) =>
    ['pending', 'assigned', 'accepted', 'in_progress'].includes(b.status)
  );
  const completedOrders = customerBookings.filter((b) => b.status === 'completed');
  const cancelledOrders = customerBookings.filter((b) => b.status === 'cancelled');

  const navItems: DashboardNavItem[] = [
    { id: 'active', label: 'Active Orders', icon: Clock, badge: activeOrders.length },
    { id: 'bookings', label: 'My Bookings', icon: Ticket, badge: customerBookings.length },
    { id: 'completed', label: 'Completed Orders', icon: CheckCircle2 },
    { id: 'cancelled', label: 'Cancelled Orders', icon: XCircle },
    { id: 'track', label: 'Track Service', icon: Navigation },
    { id: 'reviews', label: 'My Reviews', icon: Star },
    { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'support', label: 'Support & Help', icon: Headset },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  const handleCancel = async (b: Booking) => {
    await updateBooking.mutateAsync({ id: b.id, payload: { status: 'cancelled' } });
    pushToast('Booking Cancelled', `${b.ticketId} moved to Cancelled Orders.`);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking || !reviewMessage.trim()) return;
    await createReview.mutateAsync({
      customerName: reviewBooking.customerName,
      rating: reviewRating,
      message: reviewMessage.trim(),
      serviceSlug: reviewBooking.serviceSlug,
      serviceName: reviewBooking.serviceName,
      ticketId: reviewBooking.ticketId,
    });
    pushToast('Review Submitted!', 'Pending Super Admin approval before publishing.', 'success');
    setReviewBooking(null);
    setReviewMessage('');
  };

  const handleComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintText.trim()) return;
    await createComplaint.mutateAsync({
      ticketId: complaintTicket,
      raisedBy: 'Ananya Gupta',
      role: 'customer',
      subject: complaintText.trim(),
    });
    setComplaintText('');
    pushToast('Support Ticket Created', 'ONIT support team notified.', 'success');
  };

  const renderBookingTable = (items: Booking[], showCancel = false) => (
    <div className="space-y-3">
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-zinc-700">No bookings in this view yet.</p>
          <button
            onClick={() => openQuickBook()}
            className="mt-3 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Book a Service
          </button>
        </div>
      ) : (
        items.map((b) => (
          <div
            key={b.id}
            className="rounded-2xl border border-zinc-200 bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-zinc-300 transition"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-teal-700">{b.ticketId}</span>
                <StatusBadge status={b.status} />
                <span className="text-xs font-semibold text-zinc-800">{b.serviceName}</span>
              </div>
              <p className="text-sm font-medium text-zinc-700">{b.serviceRequired}</p>
              <p className="text-xs text-zinc-500">
                {b.preferredDate} · {b.preferredTime} · PIN {b.pinCode}
              </p>
              {b.technicianName && (
                <p className="text-xs text-zinc-600">
                  Technician: <span className="font-semibold text-[#0A0A0A]">{b.technicianName}</span>
                  {['assigned', 'accepted', 'in_progress'].includes(b.status) && (
                    <span className="ml-2 font-mono text-[11px] bg-[#0A0A0A] text-teal-400 px-2 py-0.5 rounded">
                      OTP: {b.completionOtp}
                    </span>
                  )}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="text-sm font-extrabold text-[#0A0A0A] mr-2">₹{b.estimatedAmount}</span>
              {showCancel && (
                <button
                  onClick={() => handleCancel(b)}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition"
                >
                  Cancel
                </button>
              )}
              {b.status === 'completed' && (
                <button
                  onClick={() => setReviewBooking(b)}
                  className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 transition"
                >
                  Rate Service
                </button>
              )}
              <button
                onClick={() =>
                  openQuickBook({
                    serviceSlug: b.serviceSlug,
                    pinCode: b.pinCode,
                    prefillProblem: `Re-booking: ${b.serviceRequired}`,
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#0A0A0A] hover:bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition"
              >
                <RefreshCw className="w-3 h-3" /> Re-book
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

  const trackedBooking = activeOrders[0] ?? customerBookings[0];
  const stepIndex = trackedBooking
    ? trackedBooking.status === 'completed'
      ? 3
      : trackedBooking.status === 'in_progress'
      ? 2
      : ['assigned', 'accepted'].includes(trackedBooking.status)
      ? 1
      : 0
    : 0;

  return (
    <DashboardShell
      role="customer"
      portalTitle="Customer Dashboard"
      portalSubtitle="Book services, track technicians, view OTPs & manage reviews."
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      primaryAction={{ label: 'New Booking', onClick: () => openQuickBook() }}
    >
      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Active Orders', value: activeOrders.length, accent: 'text-teal-700' },
          { label: 'Completed Jobs', value: completedOrders.length, accent: 'text-[#0A0A0A]' },
          { label: 'Total Bookings', value: customerBookings.length, accent: 'text-[#0A0A0A]' },
          { label: 'Saved Addresses', value: db?.savedAddresses.length ?? 0, accent: 'text-cyan-700' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-xs font-medium text-zinc-500">{kpi.label}</p>
            <p className={`mt-1 text-2xl font-extrabold tracking-tight ${kpi.accent}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {tab === 'active' && renderBookingTable(activeOrders, true)}
      {tab === 'bookings' && renderBookingTable(customerBookings, false)}
      {tab === 'completed' && renderBookingTable(completedOrders, false)}
      {tab === 'cancelled' && renderBookingTable(cancelledOrders, false)}

      {tab === 'track' && trackedBooking && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-bold text-teal-700">{trackedBooking.ticketId}</p>
              <h2 className="text-lg font-extrabold text-[#0A0A0A]">
                {trackedBooking.serviceName} — {trackedBooking.serviceRequired}
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">{trackedBooking.address}</p>
            </div>
            <StatusBadge status={trackedBooking.status} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {TRACK_STEPS.map((st, idx) => {
              const done = idx <= stepIndex;
              return (
                <div key={st.key} className="relative">
                  <div className={`h-2 rounded-full ${done ? 'bg-teal-600' : 'bg-zinc-200'}`} />
                  <p className={`mt-2 text-xs font-bold ${done ? 'text-[#0A0A0A]' : 'text-zinc-400'}`}>
                    {st.label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-zinc-500">Assigned Technician</p>
              <p className="text-sm font-bold text-[#0A0A0A]">
                {trackedBooking.technicianName || 'Pending auto-assignment'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-zinc-500">Share ONLY after job completion</p>
              <p className="font-mono text-lg font-extrabold tracking-widest text-teal-700">
                OTP: {trackedBooking.completionOtp}
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(db?.reviews ?? []).map((r) => (
            <div key={r.id} className="rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-center justify-between mb-2">
                <RatingStars rating={r.rating} />
                <StatusBadge status={r.status} />
              </div>
              <p className="text-sm text-zinc-700">“{r.message}”</p>
              <p className="mt-3 text-xs text-zinc-500">
                {r.serviceName} · {r.date}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(db?.savedAddresses ?? []).map((addr) => (
            <div key={addr.id} className="rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-[#0A0A0A]">{addr.label}</p>
                {addr.isDefault && (
                  <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-semibold text-teal-700">
                    Default
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-600 mt-1.5">{addr.address}</p>
              <p className="text-xs font-mono text-zinc-500 mt-1">PIN: {addr.pinCode}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="rounded-2xl border border-zinc-200 bg-white divide-y divide-zinc-100">
          {(db?.notifications ?? []).map((n) => (
            <div key={n.id} className="p-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#0A0A0A]">{n.title}</p>
                <p className="text-xs text-zinc-600 mt-0.5">{n.message}</p>
              </div>
              <span className="text-[11px] text-zinc-400 shrink-0">{n.time}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'support' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 max-w-xl">
          <h3 className="text-base font-bold text-[#0A0A0A]">Raise a Complaint / Support Request</h3>
          <p className="text-xs text-zinc-500 mt-0.5 mb-4">
            Requests escalate directly to the Super Admin desk.
          </p>
          <form onSubmit={handleComplaint} className="space-y-3">
            <select
              value={complaintTicket}
              onChange={(e) => setComplaintTicket(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm"
            >
              {customerBookings.map((b) => (
                <option key={b.id} value={b.ticketId}>
                  {b.ticketId} — {b.serviceName}
                </option>
              ))}
            </select>
            <textarea
              rows={3}
              required
              value={complaintText}
              onChange={(e) => setComplaintText(e.target.value)}
              placeholder="Describe your issue or escalation..."
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#0A0A0A] hover:bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white transition"
            >
              Submit Complaint
            </button>
          </form>
        </div>
      )}

      {tab === 'profile' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 max-w-xl space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#0A0A0A] text-teal-400 font-bold text-lg flex items-center justify-center">
              AG
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#0A0A0A]">Ananya Gupta</h3>
              <p className="text-xs text-zinc-500 font-mono">+91 9876543210 · Verified Member</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl bg-zinc-50 p-3">
              <p className="text-[11px] text-zinc-500">Email</p>
              <p className="text-sm font-medium text-zinc-800">ananya.gupta@example.com</p>
            </div>
            <div className="rounded-xl bg-zinc-50 p-3">
              <p className="text-[11px] text-zinc-500">Default PIN</p>
              <p className="text-sm font-mono font-semibold text-zinc-800">201014 (Indirapuram)</p>
            </div>
          </div>
        </div>
      )}

      {/* Review Submission Modal */}
      <Modal
        open={Boolean(reviewBooking)}
        onClose={() => setReviewBooking(null)}
        title={`Rate ${reviewBooking?.serviceName ?? 'Service'}`}
        subtitle={`Ticket ${reviewBooking?.ticketId}`}
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-zinc-700 mb-2">Your Rating</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setReviewRating(star)}
                  className="p-1"
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-zinc-200'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <textarea
            rows={3}
            required
            value={reviewMessage}
            onChange={(e) => setReviewMessage(e.target.value)}
            placeholder="Share your experience with the technician and service quality..."
            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 py-2.5 text-sm font-bold text-white transition"
          >
            Submit Verified Review
          </button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
