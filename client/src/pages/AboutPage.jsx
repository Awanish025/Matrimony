import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, HeartHandshake, Users, Sparkles } from 'lucide-react';
import { SectionHeading } from '../components/common/SectionHeading.jsx';
import { Button } from '../components/common/Button.jsx';

export function AboutPage() {
  return (
    <section className="bg-cream-50 py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Heritage & Vision"
          title="Rooted in Tradition. Built for Today’s Patel Families."
          subtitle="Patel Matrimony bridges timeless Gujarati and Indian family values with thoughtful, privacy-first matchmaking technology."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[
            {
              icon: HeartHandshake,
              title: 'Meaningful Lifelong Bonds',
              text: 'Marriage in the Patel community unites two families as much as two individuals. Every profile highlights education, career, native roots, and family ethos side by side.',
            },
            {
              icon: ShieldCheck,
              title: 'Uncompromising Trust & Safety',
              text: 'From OTP verification and moderation of profile photographs to consent-based contact visibility, your family’s dignity and security come first.',
            },
            {
              icon: Users,
              title: 'Pan-India & Global Samaj',
              text: 'Whether your family is based in Anand, Surat, Rajkot, Ahmedabad, Mumbai, Bengaluru, or overseas, discover compatible matches effortlessly.',
            },
            {
              icon: Sparkles,
              title: 'Fair Compatibility Discovery',
              text: 'Our discovery experience emphasizes shared lifestyle, education, goals, and partner preferences — never ranking individuals by sub-caste.',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-cream-300 bg-white p-7 shadow-card"
            >
              <card.icon className="h-8 w-8 text-maroon-800" />
              <h2 className="mt-4 font-display text-2xl font-bold text-maroon-900">{card.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{card.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl bg-maroon-900 p-8 text-center text-cream-50 sm:p-10">
          <h3 className="font-display text-3xl font-bold">Begin Your Family’s Search Today</h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-cream-200">
            Create a profile in minutes or explore curated matches from respected Patel families.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button variant="gold">Create Free Profile</Button>
            </Link>
            <Link to="/search">
              <Button
                variant="outline"
                className="border-gold-300/50 text-cream-50 hover:bg-maroon-800"
              >
                Search Profiles
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
