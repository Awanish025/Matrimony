import React from 'react';
import { SectionHeading } from '../components/common/SectionHeading.jsx';

export function TermsPage() {
  return (
    <section className="bg-cream-50 py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          align="left"
          eyebrow="Platform Guidelines"
          title="Terms of Service"
          subtitle="Respectful community standards for Patel Matrimony members and families."
        />
        <div className="mt-8 space-y-6 rounded-2xl border border-cream-300 bg-white p-7 text-sm leading-relaxed text-stone-700 shadow-card">
          <div>
            <h2 className="font-display text-2xl font-bold text-maroon-900">1. Eligibility</h2>
            <p className="mt-2">
              Members registering for marriage must meet the legal marriageable age in India (18+ for brides, 21+ for grooms) and belong to or represent a member of the Patel community seeking genuine matrimonial alliance.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-maroon-900">2. Authentic Representation</h2>
            <p className="mt-2">
              All profile details, photographs, educational qualifications, and family information must be accurate. Misrepresentation, impersonation, or commercial solicitation leads to immediate account suspension.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-maroon-900">3. Respectful Communication</h2>
            <p className="mt-2">
              Harassment, abusive messaging, or sharing another member’s private information without consent is strictly prohibited and subject to permanent removal.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
