import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LayoutDashboard, Menu, QrCode, X } from 'lucide-react';
import { OnitLogo } from '../ui/OnitLogo';
import { ROLE_ROUTES, useAuth } from '../../context/AuthContext';
import { useBootstrap } from '../../hooks/useOnitQueries';

const NAV_LINKS = [
  { label: 'Home', hash: 'top' },
  { label: 'Our Services', hash: 'services' },
  { label: 'About Us', hash: 'about' },
  { label: 'Customer Reviews', hash: 'reviews' },
  { label: 'ONIT Vlogs', hash: 'vlogs' },
  { label: 'Contact Us', hash: 'contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { role } = useAuth();
  const { data: db } = useBootstrap();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSectionClick = (hash: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        if (hash === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 120);
      return;
    }
    if (hash === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {db?.cmsConfig.showBanner && (
        <div className="bg-[#0A0A0A] text-white text-[11px] sm:text-xs py-1.5 px-4 text-center font-medium tracking-wide flex items-center justify-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-teal-400 animate-pulse" />
          <span className="truncate">{db.cmsConfig.bannerText}</span>
        </div>
      )}
      <div
        className={`w-full transition-all duration-200 border-b ${
          scrolled
            ? 'bg-white/90 backdrop-blur-md border-zinc-200/80 shadow-[0_4px_20px_-8px_rgba(0,0,0,0.08)]'
            : 'bg-white/80 backdrop-blur-sm border-zinc-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="shrink-0">
            <OnitLogo size="md" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <button
                key={item.hash}
                onClick={() => handleSectionClick(item.hash)}
                className="px-3 py-1.5 rounded-lg text-[13px] font-medium text-zinc-600 hover:text-[#0A0A0A] hover:bg-zinc-100/80 transition"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <Link
              to="/book"
              className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50/70 px-3.5 py-1.5 text-[13px] font-semibold text-teal-800 hover:bg-teal-100/80 transition"
            >
              <QrCode className="w-3.5 h-3.5" />
              Scan QR to Book
            </Link>

            {role ? (
              <Link
                to={ROLE_ROUTES[role]}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0A] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-teal-700 transition shadow-sm"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-teal-400" />
                Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0A] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-teal-700 transition shadow-sm"
              >
                Login / Register
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {/* Mobile Buttons */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/book"
              className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-3 py-1.5 text-xs font-semibold text-teal-800"
            >
              <QrCode className="w-3.5 h-3.5" />
              Book
            </Link>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="p-2 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden bg-white border-b border-zinc-200 shadow-lg"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.hash}
                  onClick={() => handleSectionClick(item.hash)}
                  className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  {item.label}
                </button>
              ))}
              <div className="mt-3 pt-3 border-t border-zinc-100 flex flex-col gap-2">
                <Link
                  to="/book"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-800"
                >
                  <QrCode className="w-4 h-4" />
                  Scan QR to Book
                </Link>
                <Link
                  to={role ? ROLE_ROUTES[role] : '/login'}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A0A0A] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  {role ? 'Open My Dashboard' : 'Login / Register (4 Portals)'}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
