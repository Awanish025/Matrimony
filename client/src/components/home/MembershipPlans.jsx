import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Check, Crown } from 'lucide-react';
import { loadMembershipPlans } from '../../store/slices/profilesSlice.js';
import { SectionHeading } from '../common/SectionHeading.jsx';
import { Button } from '../common/Button.jsx';

export function MembershipPlans() {
  const dispatch = useDispatch();
  const { plans } = useSelector((state) => state.profiles);

  useEffect(() => {
    if (plans.length === 0) {
      dispatch(loadMembershipPlans());
    }
  }, [dispatch, plans.length]);

  return (
    <section id="membership" className="bg-cream-100 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Transparent Membership"
          title="Plans Tailored for Every Family"
          subtitle="Start for free and upgrade anytime for enhanced visibility, unlimited discovery, and priority introductions."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.code}
              className={`relative flex flex-col justify-between rounded-2xl border p-7 transition duration-300 ${
                plan.isPopular
                  ? 'border-gold-500 bg-maroon-900 text-cream-50 shadow-xl lg:-translate-y-2'
                  : 'border-cream-300 bg-white text-stone-800 shadow-card'
              }`}
            >
              {plan.isPopular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-gold-400 to-gold-500 px-4 py-1 text-xs font-bold text-maroon-950 shadow">
                  <Crown className="h-3.5 w-3.5" />
                  Most Popular
                </span>
              )}

              <div>
                <h3
                  className={`font-display text-2xl font-bold ${
                    plan.isPopular ? 'text-gold-200' : 'text-maroon-900'
                  }`}
                >
                  {plan.name}
                </h3>
                <p
                  className={`mt-1.5 text-sm ${
                    plan.isPopular ? 'text-cream-200/85' : 'text-stone-600'
                  }`}
                >
                  {plan.tagline}
                </p>

                <div className="mt-6 flex items-baseline gap-2 border-b border-current/15 pb-5">
                  <span className="font-display text-4xl font-bold">
                    {plan.priceInr === 0 ? 'Free' : `₹${plan.priceInr.toLocaleString('en-IN')}`}
                  </span>
                  <span
                    className={`text-xs font-medium uppercase tracking-wider ${
                      plan.isPopular ? 'text-gold-300' : 'text-stone-500'
                    }`}
                  >
                    / {plan.billingCycle}
                  </span>
                </div>

                <ul className="mt-6 space-y-3">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm">
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          plan.isPopular ? 'text-gold-300' : 'text-maroon-700'
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link to={`/register?plan=${plan.code}`}>
                  <Button
                    variant={plan.isPopular ? 'gold' : 'primary'}
                    className="w-full"
                  >
                    {plan.priceInr === 0 ? 'Get Started Free' : `Choose ${plan.name}`}
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
