import React from 'react';

export function ProfileCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-card">
      <div className="skeleton-shimmer h-64 w-full" />
      <div className="space-y-3 p-5">
        <div className="skeleton-shimmer h-5 w-2/3 rounded-md" />
        <div className="skeleton-shimmer h-4 w-1/2 rounded-md" />
        <div className="skeleton-shimmer h-4 w-5/6 rounded-md" />
        <div className="pt-2 flex gap-2">
          <div className="skeleton-shimmer h-9 flex-1 rounded-xl" />
          <div className="skeleton-shimmer h-9 w-24 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
