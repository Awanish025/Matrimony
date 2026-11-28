import React from 'react';
import { SectionHeading } from '../components/common/SectionHeading.jsx';

export function PrivacyPolicyPage() {
  return (
    <section className="bg-cream-50 py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          align="left"
          eyebrow="Privacy & Data Protection"
          title="Privacy Policy"
          subtitle="How Patel Matrimony safeguards personal, family, and contact details."
        />
        <div className="mt-8 space-y-6 rounded-2xl border border-cream-300 bg-white p-7 text-sm leading-relaxed text-stone-700 shadow-card">
          <div>
            <h2 className="font-display text-2xl font-bold text-maroon-900">1. Information We Collect</h2>
            <p className="mt-2">
              We collect only the information necessary to provide trusted matrimonial introductions: registration details (name, email, mobile number, date of birth, gender, account creator relationship) and optional matrimonial profile attributes (education, profession, family background, lifestyle, and partner preferences).
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-maroon-900">2. Contact & Photo Privacy</h2>
            <p className="mt-2">
              Email addresses, phone numbers, and private account metadata are never exposed on public profile pages or unauthenticated API responses. Contact details are shared only when members grant explicit consent through mutual interest acceptance.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-maroon-900">3. Security Measures</h2>
            <p className="mt-2">
              Passwords are stored strictly using bcrypt hashing. All API endpoints validate inputs, enforce rate limits, apply secure HTTP headers, and sanitize queries against injection attacks.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-maroon-900">4. Account Control & Deletion</h2>
            <p className="mt-2">
              Members may update visibility preferences, block or report misuse, or permanently delete their account and associated matrimonial profile data at any time.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
