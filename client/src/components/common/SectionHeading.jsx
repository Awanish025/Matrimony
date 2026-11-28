import React from 'react';

export function SectionHeading({ eyebrow, title, subtitle, align = 'center', light = false }) {
  const alignment = align === 'center' ? 'text-center mx-auto' : 'text-left';
  return (
    <div className={`max-w-2xl ${alignment}`}>
      {eyebrow && (
        <span
          className={`mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] ${
            light ? 'text-gold-300' : 'text-gold-700'
          }`}
        >
          <span className="h-px w-6 bg-current" />
          {eyebrow}
          <span className="h-px w-6 bg-current" />
        </span>
      )}
      <h2
        className={`font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.65rem] lg:leading-tight ${
          light ? 'text-cream-50' : 'text-maroon-900'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-3 text-base leading-relaxed ${light ? 'text-cream-200/90' : 'text-stone-600'}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
