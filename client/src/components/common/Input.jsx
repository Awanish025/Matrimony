import React from 'react';

export function Input({ label, error, id, className = '', icon: Icon, ...props }) {
  const inputId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        )}
        <input
          id={inputId}
          className={`w-full rounded-xl border bg-cream-50/70 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
            Icon ? 'pl-10 pr-3.5' : 'px-3.5'
          } ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-cream-300 focus:border-maroon-700 focus:ring-maroon-700/15'
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
