import React from 'react';

interface OnitLogoProps {
  variant?: 'light' | 'dark' | 'mark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Faithful vector mark echoing the official OniT Services logo (teal house outline + QR code inside).
 * NOTE: In production, swap this SVG mark with the exact PNG asset without cropping or modifying it.
 */
export function OnitLogoMark({ className = 'w-9 h-9', dark = false }: { className?: string; dark?: boolean }) {
  const teal = dark ? '#14B8A6' : '#0D9488';
  const qrColor = dark ? '#FFFFFF' : '#0A0A0A';
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* House roof & walls echoing the PDF logo */}
      <path
        d="M8 29L32 9L56 29H49V53C49 54.6569 47.6569 56 46 56H18C16.3431 56 15 54.6569 15 53V29H8Z"
        stroke={teal}
        strokeWidth="4.2"
        strokeLinejoin="round"
        fill={dark ? 'rgba(20,184,166,0.08)' : 'rgba(13,148,136,0.05)'}
      />
      {/* Stylized chimney */}
      <path d="M43 16V11H48V20" stroke={teal} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Inner crisp QR pattern */}
      <rect x="22" y="29" width="7" height="7" rx="1" stroke={qrColor} strokeWidth="2.1" />
      <rect x="24.3" y="31.3" width="2.4" height="2.4" fill={qrColor} />

      <rect x="35" y="29" width="7" height="7" rx="1" stroke={qrColor} strokeWidth="2.1" />
      <rect x="37.3" y="31.3" width="2.4" height="2.4" fill={qrColor} />

      <rect x="22" y="42" width="7" height="7" rx="1" stroke={qrColor} strokeWidth="2.1" />
      <rect x="24.3" y="44.3" width="2.4" height="2.4" fill={qrColor} />

      {/* QR data dots */}
      <rect x="31" y="30" width="2.3" height="2.3" fill={qrColor} />
      <rect x="31" y="34" width="2.3" height="2.3" fill={qrColor} />
      <rect x="22" y="38" width="2.3" height="2.3" fill={qrColor} />
      <rect x="26.5" y="38" width="2.3" height="2.3" fill={qrColor} />
      <rect x="31" y="38" width="2.3" height="2.3" fill={qrColor} />
      <rect x="35.5" y="38" width="2.3" height="2.3" fill={teal} />
      <rect x="39.8" y="38" width="2.3" height="2.3" fill={qrColor} />
      <rect x="31" y="42.5" width="2.3" height="2.3" fill={qrColor} />
      <rect x="35" y="42.5" width="2.3" height="2.3" fill={qrColor} />
      <rect x="39.8" y="42.5" width="2.3" height="2.3" fill={teal} />
      <rect x="31" y="46.7" width="2.3" height="2.3" fill={teal} />
      <rect x="35.5" y="46.7" width="2.3" height="2.3" fill={qrColor} />
      <rect x="39.8" y="46.7" width="2.3" height="2.3" fill={qrColor} />
    </svg>
  );
}

export function OnitLogo({ variant = 'light', size = 'md', className = '' }: OnitLogoProps) {
  const isDark = variant === 'dark';
  const markSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';

  if (variant === 'mark') {
    return <OnitLogoMark className={`${markSize} ${className}`} />;
  }

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <OnitLogoMark className={markSize} dark={isDark} />
      <div className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight ${
            size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-[19px]'
          } ${isDark ? 'text-white' : 'text-[#0A0A0A]'}`}
        >
          Oni<span className={isDark ? 'text-teal-400' : 'text-teal-600'}>T</span>
          <span className={`font-medium ml-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Services
          </span>
        </span>
        <span
          className={`text-[10px] font-semibold tracking-[0.14em] uppercase mt-0.5 ${
            isDark ? 'text-zinc-400' : 'text-zinc-500'
          }`}
        >
          Everything <span className={isDark ? 'text-teal-400' : 'text-teal-600'}>OniT</span>
        </span>
      </div>
    </div>
  );
}
