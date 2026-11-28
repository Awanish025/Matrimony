import React from 'react';
import { ContactSection } from '../components/home/ContactSection.jsx';

export function ContactPage() {
  return (
    <div className="bg-cream-50">
      <div className="bg-maroon-900 py-12 text-center text-cream-50">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
          Support & Guidance
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
          Contact Patel Matrimony
        </h1>
        <p className="mx-auto mt-2 max-w-xl px-4 text-sm text-cream-200/90">
          Have questions for our community team? Send us a message and we will get back to you promptly.
        </p>
      </div>
      <ContactSection />
    </div>
  );
}
