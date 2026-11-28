import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { BRAND } from '../../data/constants.js';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gold-400/30 bg-maroon-950 text-cream-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-maroon-800 text-gold-300 ring-1 ring-gold-400/40">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-xl font-bold text-cream-50">{BRAND.name}</p>
                <p className="text-xs text-gold-300">{BRAND.tagline}</p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-cream-300/80">
              A dignified, privacy-first matrimonial platform uniting Leuva, Kadva, Anjana, and global Patel families with trust and modern convenience.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-maroon-900/70 px-3 py-1.5 text-xs text-gold-200">
              <ShieldCheck className="h-4 w-4 text-gold-300" />
              Verified Patel Community Network
            </div>
          </div>

          <div>
            <h4 className="mb-4 font-display text-lg font-semibold text-gold-200">Explore</h4>
            <ul className="space-y-2.5 text-sm text-cream-300/85">
              <li>
                <Link to="/" className="transition hover:text-gold-300">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/search" className="transition hover:text-gold-300">
                  Search Profiles
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-gold-300">
                  About Patel Matrimony
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-gold-300">
                  Create Free Profile
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-gold-300">
                  Contact & Helpdesk
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-display text-lg font-semibold text-gold-200">Legal & Trust</h4>
            <ul className="space-y-2.5 text-sm text-cream-300/85">
              <li>
                <Link to="/privacy-policy" className="transition hover:text-gold-300">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition hover:text-gold-300">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/search?lookingFor=bride" className="transition hover:text-gold-300">
                  Patel Brides
                </Link>
              </li>
              <li>
                <Link to="/search?lookingFor=groom" className="transition hover:text-gold-300">
                  Patel Grooms
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-display text-lg font-semibold text-gold-200">Connect With Us</h4>
            <ul className="space-y-3 text-sm text-cream-300/85">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <a href={`mailto:${BRAND.supportEmail}`} className="hover:text-gold-300">
                  {BRAND.supportEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <span>{BRAND.supportPhone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <span>{BRAND.officeAddress}</span>
              </li>
            </ul>

            <div className="mt-5 flex items-center gap-3">
              {[
                { label: 'Instagram', href: 'https://instagram.com' },
                { label: 'Facebook', href: 'https://facebook.com' },
                { label: 'LinkedIn', href: 'https://linkedin.com' },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-gold-400/25 bg-maroon-900 px-3 py-1.5 text-xs font-medium text-cream-200 transition hover:border-gold-300 hover:text-gold-300"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-maroon-800/80 pt-6 text-xs text-cream-300/70 sm:flex-row">
          <p>© {year} {BRAND.name}. All rights reserved.</p>
          <p>Crafted with care for the Patel Community in India & Worldwide.</p>
        </div>
      </div>
    </footer>
  );
}
