import React from 'react';
import { Quote, Heart } from 'lucide-react';
import { TESTIMONIALS } from '../../data/constants.js';
import { SectionHeading } from '../common/SectionHeading.jsx';

export function TestimonialsSection() {
  return (
    <section className="bg-maroon-900 py-16 text-cream-100 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          light
          eyebrow="Blessed Unions"
          title="Stories From Happy Patel Families"
          subtitle="Real bonds formed through shared values, family trust, and meaningful conversations."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-gold-400/30 bg-maroon-950/65 p-6 backdrop-blur-sm"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <Quote className="h-7 w-7 text-gold-300/80" />
                  <span className="rounded-full border border-gold-400/30 bg-maroon-900 px-3 py-1 text-[11px] font-medium text-gold-200">
                    {item.storyTag}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-cream-200/90">“{item.quote}”</p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-maroon-800 pt-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-cream-50">{item.couple}</h3>
                  <p className="text-xs text-gold-300">
                    {item.location} • {item.marriedDate}
                  </p>
                </div>
                <Heart className="h-4 w-4 fill-gold-400 text-gold-400" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
