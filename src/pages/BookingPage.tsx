import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, QrCode, ShieldCheck } from 'lucide-react';
import { BookingForm } from '../components/booking/BookingForm';

export function BookingPage() {
  const [params] = useSearchParams();
  const initialService = params.get('service') ?? undefined;
  const initialPin = params.get('pin') ?? '201014';

  return (
    <div className="min-h-[82vh] bg-[#F8FAFB] py-10 sm:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-[#0A0A0A] mb-5 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Homepage
        </Link>

        <div className="rounded-3xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
          <div className="bg-[#0A0A0A] text-white px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/15 border border-teal-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-teal-300 mb-2">
                <QrCode className="w-3 h-3" /> QR Direct Booking Flow
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight">Book an OniT Service</h1>
              <p className="text-xs text-zinc-400 mt-1">
                Dynamic category form with OTP verification & instant Ticket ID.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 border border-zinc-800 px-3.5 py-2 text-xs text-zinc-300 shrink-0">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              30-Day Service Warranty
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <BookingForm
              initialServiceSlug={initialService}
              initialPinCode={initialPin}
              source="qr"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
