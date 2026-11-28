import React from 'react';

export function Select({ label, options = [], id, className = '', ...props }) {
  const selectId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full rounded-xl border border-cream-300 bg-cream-50/70 px-3.5 py-2.5 text-sm text-stone-800 transition focus:border-maroon-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-maroon-700/15 ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
