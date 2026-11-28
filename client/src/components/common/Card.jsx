import React from 'react';

export function Card({ children, className = '', hover = false }) {
  return (
    <div
      className={`rounded-2xl border border-cream-300/80 bg-white shadow-card ${
        hover ? 'transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
