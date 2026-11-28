import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, Users, Lock } from 'lucide-react';
import { QuickSearchBar } from './QuickSearchBar.jsx';
import { Button } from '../common/Button.jsx';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-maroon-950">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-45"
        style={{ backgroundImage: "url('/images/hero-banner.jpg')" }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-maroon-950/90 via-maroon-900/80 to-maroon-950/95"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8 lg:pb-24 lg:pt-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-300/40 bg-maroon-900/75 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-gold-200 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-gold-300" />
            Exclusively for the Patel Community
          </div>

          <h1 className="font-display text-4xl font-bold leading-[1.12] tracking-tight text-cream-50 sm:text-5xl lg:text-6xl">
            Find Your Perfect Life Partner Within the{' '}
            <span className="text-gold-300">Patel Community.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-cream-200/90 sm:text-lg">
            Connecting Hearts, Strengthening Families. Discover verified, educated, and family-rooted Patel brides and grooms across Gujarat, Mumbai, Bengaluru, and the global diaspora — with complete privacy and dignity.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <Link to="/register">
              <Button variant="gold" size="lg">
                Create Free Profile
              </Button>
            </Link>
            <Link to="/search">
              <Button variant="outlineLight" size="lg">
                Browse Verified Profiles
              </Button>
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-5xl">
          <QuickSearchBar />
        </div>

        <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-3 text-center sm:grid-cols-3">
          {[
            { icon: ShieldCheck, label: 'Verified Patel Families' },
            { icon: Lock, label: 'Consent-First Contact Privacy' },
            { icon: Users, label: 'Leuva, Kadva & All Sub-Communities' },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-center gap-2 rounded-xl border border-gold-400/20 bg-maroon-900/55 px-4 py-2.5 text-xs font-medium text-cream-100 backdrop-blur-sm"
            >
              <item.icon className="h-4 w-4 text-gold-300" />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
