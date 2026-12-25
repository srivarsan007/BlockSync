import React from 'react';

export function RailCorridorEmblem({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="3" width="24" height="22" rx="5" stroke="currentColor" strokeWidth="1.75" opacity="0.4" />
      <path d="M6 19h16M7 10h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M10 7v14M14 7v14M18 7v14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      <circle cx="9" cy="10" r="2.2" fill="currentColor" />
      <circle cx="19" cy="19" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function CatenaryBoltIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M11 2L4.5 11h5L8.5 18l7-9h-5L11 2z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

export function SignalAspectIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="2" width="8" height="14" rx="4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="10" cy="6.2" r="1.7" fill="currentColor" />
      <circle cx="10" cy="11.8" r="1.7" stroke="currentColor" strokeWidth="1.3" />
      <path d="M10 16v2.5M7 18.5h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function BundleBridgeIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <rect x="2.5" y="4" width="6" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <rect x="11.5" y="11" width="6" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8.5 6.5h2a2 2 0 012 2v2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function CorridorLineMotif({ enabled = true }) {
  if (!enabled) return null;
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0" aria-hidden="true">
      <div
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px]"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.28), transparent)' }}
      />
      <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        <defs>
          <pattern id="bs-corridor-ticks" width="32" height="48" patternUnits="userSpaceOnUse">
            <line x1="0" y1="24" x2="32" y2="24" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3,3" />
            <line x1="16" y1="15" x2="16" y2="33" stroke="#38BDF8" strokeWidth="1.4" />
            <circle cx="16" cy="24" r="1.5" fill="#38BDF8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bs-corridor-ticks)" />
      </svg>
      <div
        className="absolute top-0 bottom-0 w-72 corridor-pulse-glow blur-sm"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.22), transparent)' }}
      />
    </div>
  );
}
