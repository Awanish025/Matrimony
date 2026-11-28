import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { loadFeaturedProfiles } from '../../store/slices/profilesSlice.js';
import { SectionHeading } from '../common/SectionHeading.jsx';
import { ProfileCard } from './ProfileCard.jsx';
import { ProfileCardSkeleton } from '../common/Skeleton.jsx';
import { Button } from '../common/Button.jsx';

export function FeaturedProfiles() {
  const dispatch = useDispatch();
  const { featured, featuredLoading, featuredError } = useSelector((state) => state.profiles);

  useEffect(() => {
    if (featured.length === 0) {
      dispatch(loadFeaturedProfiles(6));
    }
  }, [dispatch, featured.length]);

  return (
    <section className="bg-cream-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow="Curated Introductions"
            title="Featured Patel Profiles"
            subtitle="Thoughtfully screened profiles from respected Patel families across Gujarat, India, and worldwide."
          />
          <Link to="/search">
            <Button variant="outline">
              Explore All Profiles
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {featuredError && (
          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/70 p-6 text-center sm:flex-row sm:text-left">
            <p className="text-sm text-red-800">
              Could not load featured profiles right now ({featuredError}).
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => dispatch(loadFeaturedProfiles(6))}
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          </div>
        )}

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredLoading
            ? Array.from({ length: 6 }).map((_, idx) => <ProfileCardSkeleton key={idx} />)
            : featured.map((profile) => (
                <ProfileCard key={profile.profileCode} profile={profile} />
              ))}
        </div>
      </div>
    </section>
  );
}
