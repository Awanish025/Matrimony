import React from 'react';
import { UserPlus, SearchCheck, HeartHandshake } from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../../data/constants.js';
import { SectionHeading } from '../common/SectionHeading.jsx';

const STEP_ICONS = [UserPlus, SearchCheck, HeartHandshake];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-cream-100 bg-heritage-pattern py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Simple & Dignified"
          title="How Patel Matrimony Works"
          subtitle="Three thoughtful steps designed for individuals and parents seeking a meaningful lifelong partnership."
        />

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((item, idx) => {
            const Icon = STEP_ICONS[idx];
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-gold-300/50 bg-white p-7 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-maroon-800 text-gold-300 shadow-sm">
                    <Icon className="h-7 w-7" />
                  </div>
                  <span className="font-display text-4xl font-bold text-gold-400/60">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold text-maroon-900">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
