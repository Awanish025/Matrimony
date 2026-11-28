import React from 'react';

const VARIANTS = {
  primary:
    'bg-maroon-800 text-cream-50 hover:bg-maroon-900 shadow-sm hover:shadow-md focus:ring-maroon-600',
  gold:
    'bg-gradient-to-r from-gold-500 to-gold-600 text-maroon-950 font-semibold hover:from-gold-400 hover:to-gold-500 shadow-gold focus:ring-gold-400',
  outline:
    'border border-maroon-800/30 text-maroon-800 bg-transparent hover:bg-maroon-50 focus:ring-maroon-600',
  outlineLight:
    'border border-gold-300/60 text-cream-50 bg-transparent hover:bg-maroon-800/80 hover:text-gold-200 focus:ring-gold-400',
  ghost:
    'text-stone-700 hover:text-maroon-800 hover:bg-cream-200/60 focus:ring-maroon-500',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  isLoading = false,
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {isLoading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}
