import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Clock,
  ImagePlus,
  Loader2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trash2,
} from 'lucide-react';
import { useBootstrap, useCreateBooking, usePinSearch } from '../../hooks/useOnitQueries';
import { useAuth } from '../../context/AuthContext';
import type { Booking } from '../../types';
import { ServiceIcon } from '../ui/ServiceIcon';

interface BookingFormProps {
  initialServiceSlug?: string;
  initialPinCode?: string;
  initialProblem?: string;
  source?: Booking['source'];
  compact?: boolean;
  onSuccess?: (booking: Booking) => void;
}

const TIME_SLOTS = [
  '09:00 AM - 10:00 AM',
  '11:00 AM - 12:00 PM',
  '01:00 PM - 02:00 PM',
  '03:00 PM - 04:00 PM',
  '05:00 PM - 06:00 PM',
  '07:00 PM - 08:00 PM',
];

export function BookingForm({
  initialServiceSlug,
  initialPinCode = '201014',
  initialProblem = '',
  source = 'customer',
  compact = false,
  onSuccess,
}: BookingFormProps) {
  const { data: db } = useBootstrap();
  const createBooking = useCreateBooking();
  const { pushToast } = useAuth();

  const activeServices = useMemo(
    () => (db?.services ?? []).filter((s) => s.active),
    [db?.services]
  );

  const [serviceSlug, setServiceSlug] = useState(initialServiceSlug || 'ac-services');
  const [serviceRequired, setServiceRequired] = useState('');
  const [customerName, setCustomerName] = useState('Ananya Gupta');
  const [mobile, setMobile] = useState('9876543210');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [pinCode, setPinCode] = useState(initialPinCode);
  const [address, setAddress] = useState('Flat 804, Tower B, Windsor Street, Indirapuram');
  const [productDetails, setProductDetails] = useState('');
  const [brandName, setBrandName] = useState('');
  const [problemDescription, setProblemDescription] = useState(initialProblem);
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[1]);
  const [imagePreview, setImagePreview] = useState<string | undefined>();
  const [submittedBooking, setSubmittedBooking] = useState<Booking | null>(null);

  const selectedService = useMemo(
    () => activeServices.find((s) => s.slug === serviceSlug) ?? activeServices[0],
    [activeServices, serviceSlug]
  );

  const pinQuery = usePinSearch(pinCode);

  useEffect(() => {
    if (initialServiceSlug) setServiceSlug(initialServiceSlug);
  }, [initialServiceSlug]);

  useEffect(() => {
    if (selectedService && !selectedService.subServices.includes(serviceRequired)) {
      setServiceRequired(selectedService.subServices[0] || 'Standard Service');
      setBrandName('');
    }
  }, [selectedService, serviceRequired]);

  const handleSendOtp = () => {
    if (!/^\d{10}$/.test(mobile.trim())) {
      pushToast('Invalid mobile number', 'Enter a 10-digit Indian mobile number.', 'error');
      return;
    }
    setOtpSent(true);
    setOtpInput('1234');
    pushToast('Demo OTP Sent: 1234', `Verification code sent to +91 ${mobile}`, 'success');
  };

  const handleVerifyOtp = () => {
    if (otpInput.trim().length === 4) {
      setOtpVerified(true);
      pushToast('Mobile Verified', 'You can now confirm your booking.', 'success');
    } else {
      pushToast('Enter 4-digit OTP', 'Use demo code 1234 to verify.', 'error');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !address.trim() || !/^\d{6}$/.test(pinCode.trim())) {
      pushToast('Missing details', 'Please provide your name, 6-digit PIN code, and full address.', 'error');
      return;
    }
    if (!otpVerified) {
      pushToast('OTP Verification Required', 'Tap "Send OTP" and verify your mobile number first.', 'error');
      return;
    }

    const result = await createBooking.mutateAsync({
      source,
      customerName: customerName.trim(),
      mobile: mobile.trim(),
      pinCode: pinCode.trim(),
      address: address.trim(),
      serviceSlug: selectedService.slug,
      serviceName: selectedService.name,
      serviceRequired,
      productDetails: productDetails.trim() || undefined,
      brandName: brandName.trim() || undefined,
      problemDescription: problemDescription.trim() || 'Requested standard inspection & service.',
      preferredDate,
      preferredTime,
      imagePreview,
      estimatedAmount: selectedService.startingPrice,
    });

    setSubmittedBooking(result);
    pushToast('Ticket Generated!', `${result.ticketId} added to Customer & Admin dashboards.`, 'success');
    onSuccess?.(result);
  };

  if (submittedBooking) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-6 px-2"
      >
        <div className="mx-auto w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600 mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
          Booking Confirmed
        </span>
        <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0A0A0A]">
          Your Ticket is Live
        </h3>
        <p className="mt-1 text-sm text-zinc-500">
          Confirmation alerts simulated via SMS, Email & WhatsApp.
        </p>

        <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5 text-left max-w-md mx-auto space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-200/80 pb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">Ticket ID</span>
            <span className="font-mono text-sm font-bold text-teal-700 flex items-center gap-1.5">
              <Ticket className="w-4 h-4" />
              {submittedBooking.ticketId}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-zinc-500">Service</span>
            <span className="font-semibold text-[#0A0A0A]">{submittedBooking.serviceName}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-zinc-500">Sub-service</span>
            <span className="font-medium text-zinc-800 text-right max-w-[60%]">{submittedBooking.serviceRequired}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-zinc-500">Slot</span>
            <span className="font-medium text-zinc-800">
              {submittedBooking.preferredDate} · {submittedBooking.preferredTime.split(' - ')[0]}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-zinc-500">Assigned Technician</span>
            <span className="font-semibold text-teal-700">
              {submittedBooking.technicianName || 'Assigning shortly'}
            </span>
          </div>
          <div className="flex justify-between text-sm pt-2 border-t border-zinc-200/80">
            <span className="text-zinc-500">Private Completion OTP</span>
            <span className="font-mono font-bold tracking-widest bg-[#0A0A0A] text-teal-400 px-2.5 py-0.5 rounded-md text-xs">
              {submittedBooking.completionOtp}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/dashboard/customer"
            className="inline-flex items-center justify-center rounded-xl bg-[#0A0A0A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition"
          >
            Track in Customer Dashboard
          </Link>
          <button
            type="button"
            onClick={() => {
              setSubmittedBooking(null);
              setOtpVerified(false);
              setOtpSent(false);
            }}
            className="inline-flex items-center justify-center rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition"
          >
            Book Another Service
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Dynamic Service Banner */}
      {selectedService && (
        <div className="flex items-center gap-3.5 rounded-xl border border-teal-200/70 bg-teal-50/50 p-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#0A0A0A] text-teal-400 flex items-center justify-center shrink-0">
            <ServiceIcon name={selectedService.icon} className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-[#0A0A0A] truncate">{selectedService.name}</p>
            <p className="text-xs text-zinc-600">
              Starts at <span className="font-semibold text-teal-700">₹{selectedService.startingPrice}</span> · Avg SLA {selectedService.avgSlaMinutes} mins
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white border border-teal-200 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
            <Sparkles className="w-3 h-3" /> Dynamic Form
          </span>
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        {/* Service Category */}
        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Service Category *</label>
          <select
            value={serviceSlug}
            onChange={(e) => setServiceSlug(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-[#0A0A0A] focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          >
            {activeServices.map((s) => (
              <option key={s.id} value={s.slug}>
                {s.name} (from ₹{s.startingPrice})
              </option>
            ))}
          </select>
        </div>

        {/* Dynamic Sub-service */}
        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Service Required *</label>
          <select
            value={serviceRequired}
            onChange={(e) => setServiceRequired(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-[#0A0A0A] focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          >
            {(selectedService?.subServices ?? []).map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        {/* Customer Name */}
        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Customer Name *</label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        {/* Mobile Number + OTP Verification */}
        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
            Mobile Number (OTP Verification) *
          </label>
          <div className="flex gap-2">
            <input
              type="tel"
              maxLength={10}
              value={mobile}
              disabled={otpVerified}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
              placeholder="10-digit mobile"
              className="flex-1 min-w-0 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 font-mono text-sm disabled:bg-zinc-50 disabled:text-zinc-500 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
            {!otpVerified ? (
              <button
                type="button"
                onClick={handleSendOtp}
                className="shrink-0 rounded-xl bg-[#0A0A0A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition"
              >
                {otpSent ? 'Resend' : 'Send OTP'}
              </button>
            ) : (
              <span className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified
              </span>
            )}
          </div>
          <AnimatePresence>
            {otpSent && !otpVerified && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 flex items-center gap-2 overflow-hidden"
              >
                <input
                  type="text"
                  maxLength={4}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 4-digit OTP (1234)"
                  className="flex-1 rounded-lg border border-teal-300 bg-teal-50/40 px-3 py-1.5 font-mono text-xs tracking-widest focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  Verify
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* PIN Code */}
        <div>
          <label className="block text-xs font-semibold text-zinc-700 mb-1.5">PIN Code *</label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              maxLength={6}
              required
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
              placeholder="e.g. 201014"
              className="w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3.5 py-2.5 font-mono text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>
          {pinCode.length === 6 && pinQuery.data && (
            <p
              className={`mt-1 text-[11px] font-medium ${
                pinQuery.data.serviceable ? 'text-teal-700' : 'text-amber-600'
              }`}
            >
              {pinQuery.data.serviceable
                ? `✓ ${pinQuery.data.technicianCount} technicians active in ${pinQuery.data.area?.locality}`
                : 'Not yet listed — request will be routed to nearest hub.'}
            </p>
          )}
        </div>

        {/* Preferred Date & Time */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Preferred Date *</label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white pl-8 pr-2 py-2.5 text-xs focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Time Slot *</label>
            <div className="relative">
              <Clock className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white pl-8 pr-2 py-2.5 text-xs focus:border-teal-500 focus:outline-none"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Conditional Product / Appliance Details & Brand */}
      <AnimatePresence>
        {selectedService?.requiresProductDetails && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-hidden"
          >
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Product / Appliance Details
              </label>
              <input
                type="text"
                value={productDetails}
                onChange={(e) => setProductDetails(e.target.value)}
                placeholder="e.g. 1.5 Ton Split AC / Kent Grand+"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Brand Name</label>
              <select
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="">Select Brand (optional)</option>
                {selectedService.popularBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
                <option value="Other">Other Brand</option>
              </select>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Complete Address */}
      <div>
        <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Complete Address *</label>
        <input
          type="text"
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="House / Flat No., Tower, Society, Landmark"
          className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
        />
      </div>

      {/* Problem Description */}
      <div>
        <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Problem Description</label>
        <textarea
          rows={2}
          value={problemDescription}
          onChange={(e) => setProblemDescription(e.target.value)}
          placeholder="Briefly describe the issue so our technician carries the right tools & spares..."
          className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 resize-none"
        />
      </div>

      {/* Optional Image Upload */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/70 px-4 py-3">
        <div className="flex items-center gap-3">
          {imagePreview ? (
            <img src={imagePreview} alt="Issue preview" className="w-11 h-11 rounded-lg object-cover border border-zinc-200" />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-400">
              <ImagePlus className="w-5 h-5" />
            </div>
          )}
          <div>
            <p className="text-xs font-semibold text-zinc-700">Upload Photo (Optional)</p>
            <p className="text-[11px] text-zinc-500">Helps technicians prepare accurate parts & estimate.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {imagePreview && (
            <button
              type="button"
              onClick={() => setImagePreview(undefined)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition"
              aria-label="Remove image"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <label className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 transition">
            Choose File
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
        </div>
      </div>

      <button
        type="submit"
        disabled={createBooking.isPending}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 px-6 py-3.5 text-sm font-bold text-white shadow-sm shadow-teal-600/20 transition"
      >
        {createBooking.isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Creating Service Ticket...
          </>
        ) : (
          <>
            Book Service · Est. ₹{selectedService?.startingPrice ?? 299}+
          </>
        )}
      </button>
      {!otpVerified && (
        <p className="text-[11px] text-center text-zinc-500">
          Tip: Click <span className="font-semibold text-zinc-700">Send OTP</span> above and verify with demo code <span className="font-mono font-semibold text-teal-700">1234</span>.
        </p>
      )}
    </form>
  );
}
