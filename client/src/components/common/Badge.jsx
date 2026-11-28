import React from 'react';

const TONES = {
  maroon: 'bg-maroon-50 text-maroon-800 border-maroon-200',
  gold: 'bg-gold-50 text-gold-800 border-gold-300',
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  neutral: 'bg-cream-200/70 text-stone-700 border-cream-300',
};

export function Badge({ children, tone = 'maroon', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
