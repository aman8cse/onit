import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { OnitLogo } from '../ui/OnitLogo';
import { ONIT_CONTACT } from '../../data/seedData';
import { useAuth } from '../../context/AuthContext';

export function Footer() {
  const { setChatOpen } = useAuth();

  return (
    <footer id="contact" className="bg-[#0A0A0A] text-white border-t border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-zinc-800/80">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <OnitLogo variant="dark" size="md" />
            <p className="mt-4 text-sm font-medium text-teal-400">“{ONIT_CONTACT.tagline}”</p>
            <p className="mt-2.5 text-sm text-zinc-400 leading-relaxed">
              Multi-service booking & operations ecosystem built for homeowners, corporate clients, OEMs, manufacturers, and verified technicians.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-xs text-zinc-300">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
              Verified Technicians · OTP Security
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-400 mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              <li><a href="#services" className="hover:text-teal-400 transition">Our Services</a></li>
              <li><a href="#pin-search" className="hover:text-teal-400 transition">PIN Code Search</a></li>
              <li><a href="#reviews" className="hover:text-teal-400 transition">Customer Reviews</a></li>
              <li><a href="#vlogs" className="hover:text-teal-400 transition">ONIT Vlogs</a></li>
              <li><Link to="/book" className="hover:text-teal-400 transition">QR Direct Booking</Link></li>
              <li>
                <button onClick={() => setChatOpen(true)} className="hover:text-teal-400 transition">
                  AI Support Assistant
                </button>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-400 mb-4">
              Login Portals
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              <li><Link to="/login?role=customer" className="hover:text-teal-400 transition">Customer Dashboard</Link></li>
              <li><Link to="/login?role=client" className="hover:text-teal-400 transition">Corporate / B2B Client</Link></li>
              <li><Link to="/login?role=oem" className="hover:text-teal-400 transition">OEMs & Manufacturers</Link></li>
              <li><Link to="/login?role=provider" className="hover:text-teal-400 transition">Service Provider Portal</Link></li>
              <li><Link to="/login?role=admin" className="hover:text-teal-400 transition">Super Admin Console</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-400 mb-4">
              Contact Us
            </h4>
            <ul className="space-y-3.5 text-sm text-zinc-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span className="leading-snug">{ONIT_CONTACT.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <div className="font-mono text-[13px]">
                  <a href={`tel:${ONIT_CONTACT.phones[0]}`} className="hover:text-teal-400 transition block">
                    +91 {ONIT_CONTACT.phones[0]}
                  </a>
                  <a href={`tel:${ONIT_CONTACT.phones[1]}`} className="hover:text-teal-400 transition block">
                    +91 {ONIT_CONTACT.phones[1]}
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-teal-400 shrink-0" />
                <a href={`mailto:${ONIT_CONTACT.email}`} className="hover:text-teal-400 transition">
                  {ONIT_CONTACT.email}
                </a>
              </li>
            </ul>
            <p className="mt-4 text-xs text-zinc-500">{ONIT_CONTACT.hours}</p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} OniT Services (Everything OniT). All rights reserved.</p>
          <p className="font-mono text-[11px] text-zinc-600">
            Interactive Frontend Demo · React + Tailwind + TanStack Query + Framer Motion
          </p>
        </div>
      </div>
    </footer>
  );
}
