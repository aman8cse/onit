import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  Lock,
  MapPin,
  Play,
  QrCode,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useBootstrap, usePinSearch } from '../hooks/useOnitQueries';
import { useAuth } from '../context/AuthContext';
import { ONIT_CONTACT } from '../data/seedData';
import { ServiceIcon } from '../components/ui/ServiceIcon';
import { CachePill, Modal, RatingStars, StatusBadge } from '../components/ui/Primitives';
import type { VlogItem } from '../types';

const PRESET_PINS = ['201014', '201010', '201301', '110092', '122001'];

const VLOG_CATEGORIES = ['All', 'Service Tips', 'Technician Stories', 'Safety', 'ONIT Updates'] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export function HomePage() {
  const { data: db, isLoading } = useBootstrap();
  const { openQuickBook, pushToast, setChatOpen } = useAuth();

  const [pinInput, setPinInput] = useState('201014');
  const [activePin, setActivePin] = useState('201014');
  const pinQuery = usePinSearch(activePin);

  const [reviewFilter, setReviewFilter] = useState<string>('all');
  const [vlogFilter, setVlogFilter] = useState<string>('All');
  const [selectedVlog, setSelectedVlog] = useState<VlogItem | null>(null);

  const activeServices = useMemo(
    () => (db?.services ?? []).filter((s) => s.active),
    [db?.services]
  );

  const approvedReviews = useMemo(() => {
    const base = (db?.reviews ?? []).filter((r) => r.status === 'approved');
    if (reviewFilter === 'all') return base;
    return base.filter((r) => r.serviceSlug === reviewFilter);
  }, [db?.reviews, reviewFilter]);

  const filteredVlogs = useMemo(() => {
    const all = db?.vlogs ?? [];
    if (vlogFilter === 'All') return all;
    return all.filter((v) => v.category === vlogFilter);
  }, [db?.vlogs, vlogFilter]);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pinInput.trim())) {
      pushToast('Enter a 6-digit PIN code', 'Try 201014 (Indirapuram) or 201301 (Noida).', 'error');
      return;
    }
    setActivePin(pinInput.trim());
  };

  const qrTargetUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/#/book` : ONIT_CONTACT.productionUrl;

  const handleShareVlog = (v: VlogItem) => {
    navigator.clipboard?.writeText(`https://www.youtube.com/watch?v=${v.youtubeId}`).catch(() => {});
    pushToast('Video link copied!', v.title, 'success');
  };

  return (
    <div className="bg-white">
      {/* 1. HERO SECTION — Heading + PIN Search + Prominent QR Card */}
      <section id="top" className="relative overflow-hidden bg-white border-b border-zinc-100">
        <div className="absolute inset-0 bg-onit-grid opacity-60 pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-teal-400/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-[420px] h-[420px] rounded-full bg-cyan-400/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Tagline + PIN Code Search */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50/90 px-3.5 py-1 text-xs font-semibold text-teal-800 mb-5">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                Verified Home, Corporate & OEM Services
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-extrabold tracking-[-0.03em] leading-[1.06] text-[#0A0A0A]">
                {db?.cmsConfig.heroTagline ?? ONIT_CONTACT.tagline}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                {db?.cmsConfig.heroSubheadline ??
                  'Book certified electricians, plumbers, AC, RO, CCTV, and digital lock experts in seconds — or manage corporate & OEM operations from one unified platform.'}
              </p>

              {/* Prominent PIN Code Search Box */}
              <div id="pin-search" className="mt-8 rounded-2xl border border-zinc-200 bg-white p-2 shadow-[0_12px_40px_-12px_rgba(13,148,136,0.16)] max-w-xl">
                <form onSubmit={handlePinSubmit} className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <MapPin className="w-4 h-4 text-teal-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit PIN code (e.g. 201014)"
                      className="w-full rounded-xl bg-zinc-50 pl-10 pr-4 py-3 font-mono text-sm font-semibold text-[#0A0A0A] placeholder:font-sans placeholder:font-normal placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/25"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A0A0A] hover:bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition shrink-0"
                  >
                    <Search className="w-4 h-4 text-teal-400" />
                    Check Area
                  </button>
                </form>
                <div className="px-2 pt-2.5 pb-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-zinc-400 font-medium mr-1">Try PIN:</span>
                  {PRESET_PINS.map((pin) => (
                    <button
                      key={pin}
                      type="button"
                      onClick={() => {
                        setPinInput(pin);
                        setActivePin(pin);
                      }}
                      className={`font-mono px-2.5 py-0.5 rounded-full border transition ${
                        activePin === pin
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:border-teal-400 hover:text-teal-700'
                      }`}
                    >
                      {pin}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Row & Trust Signals */}
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                  Background-verified pros
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-teal-600" />
                  Avg. 45–60 min dispatch
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  4.9 / 5 average rating
                </span>
              </div>
            </motion.div>

            {/* Right Column: Prominent QR Code Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-3xl bg-[#0A0A0A] text-white p-6 sm:p-7 shadow-2xl border border-zinc-800 overflow-hidden">
                <div className="absolute inset-0 bg-onit-dark-grid opacity-70 pointer-events-none" />
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/15 border border-teal-500/30 px-3 py-1 text-[11px] font-semibold text-teal-300">
                      <QrCode className="w-3.5 h-3.5" />
                      Instant QR Booking
                    </span>
                    <span className="text-[11px] font-mono text-zinc-400">Everything OniT</span>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5">
                    {/* Live Scannable QR Container */}
                    <div className="relative p-3.5 bg-white rounded-2xl shadow-lg shrink-0 overflow-hidden group">
                      <QRCodeSVG
                        value={qrTargetUrl}
                        size={140}
                        level="M"
                        fgColor="#0A0A0A"
                        bgColor="#FFFFFF"
                      />
                      {/* Subtle scanning beam */}
                      <div className="pointer-events-none absolute inset-x-2 top-2 h-0.5 bg-gradient-to-r from-transparent via-teal-500 to-transparent animate-qr-scan" />
                    </div>

                    <div className="text-center sm:text-left lg:text-center xl:text-left">
                      <h2 className="text-xl font-extrabold tracking-tight text-white">
                        {db?.cmsConfig.qrDisplayTitle ?? 'Scan the QR to Book the Service'}
                      </h2>
                      <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                        {db?.cmsConfig.qrSupportingText ??
                          'Scan the QR code, select the service and book your ticket.'}
                      </p>
                      <div className="mt-4 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-2">
                        <Link
                          to="/book"
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#0A0A0A] px-4 py-2.5 text-xs font-bold transition"
                        >
                          Book Now
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => openQuickBook({ pinCode: activePin })}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-4 py-2.5 text-xs font-semibold text-white transition"
                        >
                          Quick Modal
                        </button>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 pt-4 border-t border-zinc-800/80 text-[11px] font-mono text-zinc-500 flex items-center justify-between gap-2">
                    <span className="truncate">Target: /book (Production URL ready)</span>
                    <span className="text-teal-400 shrink-0">● Live</span>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. LIVE PIN CODE RESULTS BAND */}
      <section className="bg-[#F8FAFB] border-b border-zinc-200/70 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
                PIN Code Service Coverage
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0A0A0A] mt-1">
                {pinQuery.isLoading
                  ? `Checking technicians in ${activePin}…`
                  : pinQuery.data?.serviceable
                  ? `${pinQuery.data.technicianCount} Verified Technicians in ${pinQuery.data.area?.locality} (${activePin})`
                  : `Coverage Preview for PIN ${activePin}`}
              </h2>
            </div>
            <div className="flex items-center gap-2.5">
              <CachePill
                label="PIN API"
                isFetching={pinQuery.isFetching}
                isStale={pinQuery.isStale}
                latencyMs={pinQuery.data?.meta.latencyMs}
              />
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-zinc-200/70 px-2.5 py-1 text-[11px] font-medium text-zinc-700">
                <Lock className="w-3 h-3" /> Contact details protected
              </span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {pinQuery.isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-32 rounded-2xl bg-white border border-zinc-200 animate-pulse" />
                ))}
              </div>
            ) : pinQuery.data?.serviceable ? (
              <motion.div
                key={activePin}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                {/* Available Service Categories Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-500 mr-1">Available Services:</span>
                  {pinQuery.data.availableCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => openQuickBook({ serviceSlug: cat.slug, pinCode: activePin })}
                      className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-800 hover:border-teal-500 hover:text-teal-700 transition shadow-2xs"
                    >
                      <ServiceIcon name={cat.icon} className="w-3.5 h-3.5 text-teal-600" />
                      {cat.name}
                    </button>
                  ))}
                </div>

                {/* Technician Cards (No personal contact info exposed!) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {pinQuery.data.technicians.map((tech) => (
                    <div
                      key={tech.id}
                      className="group rounded-2xl border border-zinc-200 bg-white p-4 hover:border-teal-400 hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#0A0A0A] text-teal-400 font-bold text-xs flex items-center justify-center shrink-0">
                            {tech.avatarInitials}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#0A0A0A] flex items-center gap-1">
                              {tech.name}
                              {tech.verified && <BadgeCheck className="w-3.5 h-3.5 text-teal-600" />}
                            </p>
                            <p className="text-[11px] text-zinc-500">{tech.primarySkill}</p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3.5 pt-3 border-t border-zinc-100 flex items-center justify-between">
                        <div className="flex items-center gap-1 text-xs font-bold text-[#0A0A0A]">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {tech.rating.toFixed(1)}
                          <span className="font-normal text-zinc-400">({tech.totalJobs})</span>
                        </div>
                        <StatusBadge status={tech.availability} />
                      </div>
                      <button
                        onClick={() =>
                          openQuickBook({ serviceSlug: tech.skillCategories[0], pinCode: activePin })
                        }
                        className="mt-3 w-full rounded-lg bg-zinc-50 border border-zinc-200 py-1.5 text-xs font-semibold text-zinc-700 group-hover:bg-teal-600 group-hover:text-white group-hover:border-teal-600 transition"
                      >
                        Book Skill Category
                      </button>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-zinc-400" />
                  For privacy & safety, personal contact details of technicians are never displayed publicly and are shared only after booking confirmation.
                </p>
              </motion.div>
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-amber-900">
                    PIN {activePin} is not yet live in this demo dataset.
                  </p>
                  <p className="text-xs text-amber-800/80 mt-0.5">
                    Click a supported demo PIN like <span className="font-mono font-bold">201014</span>, <span className="font-mono font-bold">201010</span>, or <span className="font-mono font-bold">201301</span> — or request coverage via Admin.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setPinInput('201014');
                    setActivePin('201014');
                  }}
                  className="rounded-xl bg-[#0A0A0A] px-4 py-2 text-xs font-semibold text-white shrink-0"
                >
                  Load 201014
                </button>
              </div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 3. ALL SERVICES SECTION (9 Required Categories) */}
      <section id="services" className="py-16 lg:py-22 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
              All Services
            </p>
            <h2 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A0A0A]">
              One platform for every repair & install.
            </h2>
            <p className="mt-2 text-sm sm:text-base text-zinc-600 max-w-xl">
              Tap any category to open a dynamic booking form customized with appliances, brands, slots, and OTP verification.
            </p>
          </div>
          <Link
            to="/book"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 shrink-0"
          >
            Open full booking page <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-72 rounded-2xl bg-zinc-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeServices.map((service, idx) => (
              <motion.button
                key={service.id}
                custom={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-40px' }}
                variants={fadeUp}
                onClick={() => openQuickBook({ serviceSlug: service.slug, pinCode: activePin })}
                className="group text-left rounded-2xl border border-zinc-200 bg-white overflow-hidden hover:border-teal-500/80 hover:shadow-[0_16px_38px_-14px_rgba(13,148,136,0.2)] transition-all duration-300 flex flex-col"
              >
                {/* Service Image Header with Icon Badge */}
                <div className="relative h-44 w-full overflow-hidden bg-zinc-100">
                  <img
                    src={service.imageUrl}
                    alt={service.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                  <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold text-[#0A0A0A] shadow-xs">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {service.rating.toFixed(1)}
                  </div>
                  <div className="absolute top-3 right-3 rounded-full bg-[#0A0A0A]/80 backdrop-blur-sm px-2.5 py-1 text-[10px] font-mono font-semibold text-teal-300">
                    ~{service.avgSlaMinutes}m SLA
                  </div>
                  <div className="absolute bottom-3 left-4 flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center shadow-md">
                      <ServiceIcon name={service.icon} className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-extrabold text-white drop-shadow-sm">
                      {service.name}
                    </h3>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-sm text-zinc-600 leading-relaxed">{service.shortDesc}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {service.includedHighlights.slice(0, 2).map((h) => (
                        <span
                          key={h}
                          className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600"
                        >
                          <CheckCircle2 className="w-3 h-3 text-teal-600" />
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-zinc-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-zinc-400 block leading-none">Starts from</span>
                      <span className="text-base font-extrabold text-[#0A0A0A]">
                        ₹{service.startingPrice}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-xl bg-[#0A0A0A] group-hover:bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white transition">
                      Book Service
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </section>

      {/* 4. HOW IT WORKS — Minimal 3-Step Strip */}
      <section className="bg-[#0A0A0A] text-white py-16 border-y border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-400">
                Zero Friction
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
                Booked in 3 simple steps.
              </h2>
              <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
                Designed around minimum clicks, verified OTP handshakes, and real-time status updates across SMS, Email, and WhatsApp.
              </p>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[
                {
                  step: '01',
                  title: 'Scan QR or Search PIN',
                  desc: 'Verify live availability and rated technicians in your exact locality.',
                },
                {
                  step: '02',
                  title: 'Dynamic Ticket Form',
                  desc: 'Choose service, brand, time slot, and verify mobile with OTP.',
                },
                {
                  step: '03',
                  title: 'Track & Verify via OTP',
                  desc: 'Follow live technician updates and close the job securely.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 hover:border-teal-500/40 transition"
                >
                  <span className="font-mono text-xs font-bold text-teal-400">{item.step}</span>
                  <h3 className="mt-2 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. CUSTOMER RATINGS & REVIEWS */}
      <section id="reviews" className="py-16 lg:py-22 bg-[#F8FAFB] border-b border-zinc-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
                Customer Ratings & Reviews
              </p>
              <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#0A0A0A]">
                Verified feedback from real bookings.
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setReviewFilter('all')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                  reviewFilter === 'all'
                    ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                    : 'bg-white text-zinc-600 border-zinc-200 hover:border-teal-400'
                }`}
              >
                All Services
              </button>
              {activeServices.slice(0, 5).map((s) => (
                <button
                  key={s.slug}
                  onClick={() => setReviewFilter(s.slug)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                    reviewFilter === s.slug
                      ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                      : 'bg-white text-zinc-600 border-zinc-200 hover:border-teal-400'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {approvedReviews.map((rev) => (
              <motion.div
                key={rev.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-zinc-200 bg-white p-5 flex flex-col justify-between shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <RatingStars rating={rev.rating} />
                    <span className="rounded-full bg-teal-50 border border-teal-100 px-2.5 py-0.5 text-[10px] font-semibold text-teal-800">
                      {rev.serviceName}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-700 leading-relaxed">“{rev.message}”</p>
                </div>
                <div className="mt-5 pt-3.5 border-t border-zinc-100 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-[#0A0A0A] flex items-center gap-1">
                      {rev.customerName}
                      {rev.verifiedBooking && <BadgeCheck className="w-3.5 h-3.5 text-teal-600" />}
                    </p>
                    <p className="text-[11px] text-zinc-400 font-mono">
                      {rev.ticketId || 'Verified Ticket'}
                    </p>
                  </div>
                  <span className="text-[11px] text-zinc-400">{rev.date}</span>
                </div>
              </motion.div>
            ))}
          </div>
          {approvedReviews.length === 0 && (
            <p className="text-sm text-zinc-500 text-center py-8">
              No approved reviews in this category yet. Approve pending reviews in the Super Admin dashboard!
            </p>
          )}
        </div>
      </section>

      {/* 6. ONIT VLOGS / VIDEOS SECTION */}
      <section id="vlogs" className="py-16 lg:py-22 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
              ONIT Vlogs
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#0A0A0A]">
              Service tips, technician stories & updates.
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {VLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setVlogFilter(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                  vlogFilter === cat
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-zinc-600 border-zinc-200 hover:border-teal-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredVlogs.map((v) => (
            <div
              key={v.id}
              className="group rounded-2xl border border-zinc-200 bg-white overflow-hidden hover:border-teal-400 hover:shadow-md transition flex flex-col"
            >
              <button
                onClick={() => setSelectedVlog(v)}
                className="relative h-44 w-full overflow-hidden bg-zinc-900 text-left"
              >
                <img
                  src={v.thumbnailUrl}
                  alt={v.title}
                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 group-hover:opacity-75 transition duration-500"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-12 h-12 rounded-full bg-white/95 text-[#0A0A0A] flex items-center justify-center shadow-lg group-hover:bg-teal-500 group-hover:text-white group-hover:scale-110 transition">
                    <Play className="w-5 h-5 ml-0.5 fill-current" />
                  </span>
                </div>
                <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/75 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                  {v.duration}
                </span>
                <span className="absolute top-2.5 left-2.5 rounded-full bg-teal-600/95 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                  {v.category}
                </span>
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#0A0A0A] leading-snug line-clamp-2">
                    {v.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                    {v.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>{v.views} views · {v.publishedAt}</span>
                  <button
                    onClick={() => handleShareVlog(v)}
                    className="p-1 rounded-md hover:bg-zinc-100 hover:text-teal-700 transition"
                    aria-label="Share video"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. ABOUT ONIT + 4 DEDICATED PORTALS */}
      <section id="about" className="bg-[#F8FAFB] border-t border-zinc-200/70 py-16 lg:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700">
              About ONIT Ecosystem
            </p>
            <h2 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A0A0A]">
              Not just a booking site — a complete service ecosystem.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 leading-relaxed">
              ONIT connects everyday households with trusted professionals while powering corporate facility teams, OEM after-sales warranty calls, and technician operations through four role-based portals plus a centralized Super Admin console.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                role: 'customer',
                title: 'Customer Portal',
                desc: 'Book services, track live ticket progress, view completion OTPs, re-book orders & post verified reviews.',
                icon: UserCheck,
                badge: 'B2C Home',
              },
              {
                role: 'client',
                title: 'Client / Corporate',
                desc: 'Manage multiple sites, bulk service bookings, invoices, complaints, and SLA analytics dashboards.',
                icon: Building2,
                badge: 'B2B',
              },
              {
                role: 'oem',
                title: 'OEMs & Manufacturers',
                desc: 'Warranty & non-warranty calls, bulk tickets, parts logs, TAT monitoring, and automated MIS reports.',
                icon: Cpu,
                badge: 'Enterprise',
              },
              {
                role: 'provider',
                title: 'Service Providers',
                desc: 'KYC onboarding, PIN area selection, Accept/Reject jobs, OTP completion, photo proof & earnings.',
                icon: Wrench,
                badge: 'Partners',
              },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <Link
                  key={p.role}
                  to={`/login?role=${p.role}`}
                  className="group rounded-2xl border border-zinc-200 bg-white p-5 hover:border-teal-500 hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-[#0A0A0A] text-teal-400 flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                        {p.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0A0A0A]">{p.title}</h3>
                    <p className="mt-1.5 text-xs text-zinc-600 leading-relaxed">{p.desc}</p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-teal-700 group-hover:translate-x-0.5 transition-transform">
                    Open Demo Portal <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Discrete Super Admin + AI Assistant Banner */}
          <div className="mt-8 rounded-2xl bg-[#0A0A0A] text-white p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-400">
                Centralized Operations
              </p>
              <h3 className="text-lg font-bold mt-1">
                Explore the Super Admin Dashboard or test our live AI Assistant
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Manage services, PIN coverage, technician assignment, review approvals, vlogs, CMS banners, and SMS/WhatsApp alerts in real time.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                onClick={() => setChatOpen(true)}
                className="rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 px-4 py-2.5 text-xs font-semibold text-white transition"
              >
                Try AI Chatbot
              </button>
              <Link
                to="/login?role=admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#0A0A0A] px-4 py-2.5 text-xs font-bold transition"
              >
                Super Admin Console
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Vlog Player Modal */}
      <Modal
        open={Boolean(selectedVlog)}
        onClose={() => setSelectedVlog(null)}
        title={selectedVlog?.title ?? 'ONIT Vlog'}
        subtitle={selectedVlog ? `${selectedVlog.category} · ${selectedVlog.publishedAt}` : undefined}
        maxWidth="max-w-2xl"
      >
        {selectedVlog && (
          <div className="space-y-4">
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-zinc-200">
              <iframe
                src={`https://www.youtube.com/embed/${selectedVlog.youtubeId}?rel=0`}
                title={selectedVlog.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <p className="text-sm text-zinc-600 leading-relaxed">{selectedVlog.description}</p>
            <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
              <span className="text-xs text-zinc-400">{selectedVlog.views} views</span>
              <button
                onClick={() => handleShareVlog(selectedVlog)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                <Share2 className="w-3.5 h-3.5" /> Share Link
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
