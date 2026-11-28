import React from 'react';
import {
  ShieldCheck,
  Lock,
  Users,
  Sparkles,
  Award,
  Headphones,
} from 'lucide-react';
import { WHY_CHOOSE_ITEMS } from '../../data/constants.js';
import { SectionHeading } from '../common/SectionHeading.jsx';

const ICONS = [Award, ShieldCheck, Lock, Users, Sparkles, Headphones];

export function WhyChooseUs() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Commitment"
          title="Why Families Trust Patel Matrimony"
          subtitle="Built with modern security standards and deep respect for Patel community traditions."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_ITEMS.map((item, idx) => {
            const Icon = ICONS[idx];
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-cream-300 bg-cream-50/70 p-6 transition hover:border-gold-400/70 hover:bg-cream-50 hover:shadow-card"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-maroon-50 text-maroon-800 ring-1 ring-maroon-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-gold-100 px-3 py-1 text-[11px] font-semibold text-gold-800">
                    {item.badge}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-maroon-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
