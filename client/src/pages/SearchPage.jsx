import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { SlidersHorizontal, RotateCcw, SearchX, ChevronLeft, ChevronRight } from 'lucide-react';
import { runPublicSearch } from '../store/slices/profilesSlice.js';
import {
  AGE_OPTIONS,
  EDUCATION_OPTIONS,
  FAMILY_TYPE_OPTIONS,
  HEIGHT_OPTIONS,
  INCOME_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  MOTHER_TONGUE_OPTIONS,
  SUB_COMMUNITY_OPTIONS,
} from '../data/constants.js';
import { ProfileCard } from '../components/home/ProfileCard.jsx';
import { ProfileCardSkeleton } from '../components/common/Skeleton.jsx';
import { Button } from '../components/common/Button.jsx';
import { Input } from '../components/common/Input.jsx';
import { Select } from '../components/common/Select.jsx';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { searchResults, searchPagination, searchLoading, searchError } = useSelector(
    (state) => state.profiles
  );
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [filters, setFilters] = useState({
    lookingFor: searchParams.get('lookingFor') || '',
    minAge: searchParams.get('minAge') || '21',
    maxAge: searchParams.get('maxAge') || '35',
    minHeightInches: searchParams.get('minHeightInches') || '',
    maxHeightInches: searchParams.get('maxHeightInches') || '',
    maritalStatus: searchParams.get('maritalStatus') || 'All',
    education: searchParams.get('education') || 'All',
    occupation: searchParams.get('occupation') || '',
    annualIncome: searchParams.get('annualIncome') || 'All',
    location: searchParams.get('location') || '',
    city: searchParams.get('city') || '',
    state: searchParams.get('state') || '',
    nativePlace: searchParams.get('nativePlace') || '',
    subCommunity: searchParams.get('subCommunity') || 'All',
    motherTongue: searchParams.get('motherTongue') || 'All',
    familyType: searchParams.get('familyType') || 'All',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  });

  useEffect(() => {
    const next = {
      lookingFor: searchParams.get('lookingFor') || '',
      minAge: searchParams.get('minAge') || '21',
      maxAge: searchParams.get('maxAge') || '35',
      minHeightInches: searchParams.get('minHeightInches') || '',
      maxHeightInches: searchParams.get('maxHeightInches') || '',
      maritalStatus: searchParams.get('maritalStatus') || 'All',
      education: searchParams.get('education') || 'All',
      occupation: searchParams.get('occupation') || '',
      annualIncome: searchParams.get('annualIncome') || 'All',
      location: searchParams.get('location') || '',
      city: searchParams.get('city') || '',
      state: searchParams.get('state') || '',
      nativePlace: searchParams.get('nativePlace') || '',
      subCommunity: searchParams.get('subCommunity') || 'All',
      motherTongue: searchParams.get('motherTongue') || 'All',
      familyType: searchParams.get('familyType') || 'All',
      sort: searchParams.get('sort') || 'newest',
      page: Number(searchParams.get('page')) || 1,
    };
    setFilters(next);
    dispatch(runPublicSearch({ ...next, limit: 6 }));
  }, [searchParams, dispatch]);

  const applyFilters = (nextFilters) => {
    const params = new URLSearchParams();
    Object.entries(nextFilters).forEach(([key, val]) => {
      if (val && val !== 'All') {
        params.set(key, String(val));
      }
    });
    setSearchParams(params);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    applyFilters({ ...filters, page: 1 });
  };

  const handleReset = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <section className="bg-cream-50 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-cream-300 pb-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Patel Community Directory
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900 sm:text-4xl">
              Discover Compatible Profiles
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">
              Showing {searchPagination.total} verified Patel profiles matching your preferences.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Select
              aria-label="Sort profiles"
              value={filters.sort}
              onChange={(e) => applyFilters({ ...filters, sort: e.target.value, page: 1 })}
              options={[
                { value: 'newest', label: 'Sort: Newest Profiles' },
                { value: 'active', label: 'Sort: Recently Active' },
                ...(isAuthenticated
                  ? [{ value: 'compatibility', label: 'Sort: Best Compatibility' }]
                  : []),
              ]}
              className="w-56 bg-white"
            />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <form
              onSubmit={handleSubmit}
              className="sticky top-24 space-y-3.5 rounded-2xl border border-cream-300 bg-white p-5 shadow-card"
            >
              <div className="flex items-center justify-between border-b border-cream-200 pb-3">
                <div className="flex items-center gap-2 text-maroon-900">
                  <SlidersHorizontal className="h-4 w-4" />
                  <h2 className="font-display text-xl font-bold">Refine Search</h2>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs font-medium text-maroon-700 hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              <Select
                label="Looking For"
                value={filters.lookingFor}
                onChange={(e) => setFilters((p) => ({ ...p, lookingFor: e.target.value }))}
                options={[
                  { value: '', label: 'Both Brides & Grooms' },
                  { value: 'bride', label: 'Patel Bride' },
                  { value: 'groom', label: 'Patel Groom' },
                ]}
              />

              <div className="grid grid-cols-2 gap-2.5">
                <Select
                  label="Min Age"
                  value={filters.minAge}
                  onChange={(e) => setFilters((p) => ({ ...p, minAge: e.target.value }))}
                  options={AGE_OPTIONS}
                />
                <Select
                  label="Max Age"
                  value={filters.maxAge}
                  onChange={(e) => setFilters((p) => ({ ...p, maxAge: e.target.value }))}
                  options={AGE_OPTIONS}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Select
                  label="Min Height"
                  value={filters.minHeightInches}
                  onChange={(e) => setFilters((p) => ({ ...p, minHeightInches: e.target.value }))}
                  options={[
                    { value: '', label: 'Any' },
                    ...HEIGHT_OPTIONS.map((h) => ({ value: String(h.inches), label: h.value })),
                  ]}
                />
                <Select
                  label="Max Height"
                  value={filters.maxHeightInches}
                  onChange={(e) => setFilters((p) => ({ ...p, maxHeightInches: e.target.value }))}
                  options={[
                    { value: '', label: 'Any' },
                    ...HEIGHT_OPTIONS.map((h) => ({ value: String(h.inches), label: h.value })),
                  ]}
                />
              </div>

              <Select
                label="Marital Status"
                value={filters.maritalStatus}
                onChange={(e) => setFilters((p) => ({ ...p, maritalStatus: e.target.value }))}
                options={MARITAL_STATUS_OPTIONS}
              />

              <Select
                label="Education"
                value={filters.education}
                onChange={(e) => setFilters((p) => ({ ...p, education: e.target.value }))}
                options={EDUCATION_OPTIONS}
              />

              <Input
                label="Occupation"
                placeholder="e.g. Doctor, Engineer, CA"
                value={filters.occupation}
                onChange={(e) => setFilters((p) => ({ ...p, occupation: e.target.value }))}
              />

              <Select
                label="Annual Income"
                value={filters.annualIncome}
                onChange={(e) => setFilters((p) => ({ ...p, annualIncome: e.target.value }))}
                options={INCOME_OPTIONS}
              />

              <div className="grid grid-cols-2 gap-2.5">
                <Input
                  label="City"
                  placeholder="Ahmedabad"
                  value={filters.city}
                  onChange={(e) => setFilters((p) => ({ ...p, city: e.target.value }))}
                />
                <Input
                  label="State"
                  placeholder="Gujarat"
                  value={filters.state}
                  onChange={(e) => setFilters((p) => ({ ...p, state: e.target.value }))}
                />
              </div>

              <Input
                label="Native Place"
                placeholder="e.g. Anand, Mehsana"
                value={filters.nativePlace}
                onChange={(e) => setFilters((p) => ({ ...p, nativePlace: e.target.value }))}
              />

              <Select
                label="Sub-Community (Optional)"
                value={filters.subCommunity}
                onChange={(e) => setFilters((p) => ({ ...p, subCommunity: e.target.value }))}
                options={SUB_COMMUNITY_OPTIONS}
              />

              <div className="grid grid-cols-2 gap-2.5">
                <Select
                  label="Mother Tongue"
                  value={filters.motherTongue}
                  onChange={(e) => setFilters((p) => ({ ...p, motherTongue: e.target.value }))}
                  options={MOTHER_TONGUE_OPTIONS}
                />
                <Select
                  label="Family Type"
                  value={filters.familyType}
                  onChange={(e) => setFilters((p) => ({ ...p, familyType: e.target.value }))}
                  options={FAMILY_TYPE_OPTIONS}
                />
              </div>

              <Button type="submit" variant="primary" className="w-full">
                Apply Filters
              </Button>
            </form>
          </aside>

          <div className="lg:col-span-9">
            {searchError && (
              <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                {searchError}
              </div>
            )}

            {searchLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProfileCardSkeleton key={i} />
                ))}
              </div>
            ) : searchResults.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-cream-300 bg-white px-6 py-16 text-center shadow-card">
                <SearchX className="h-12 w-12 text-maroon-300" />
                <h3 className="mt-4 font-display text-2xl font-bold text-maroon-900">
                  No Matching Profiles Found
                </h3>
                <p className="mt-2 max-w-md text-sm text-stone-600">
                  Try widening your age range, clearing the city filter, or viewing all Patel sub-communities.
                </p>
                <Button variant="outline" className="mt-6" onClick={handleReset}>
                  Reset All Filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {searchResults.map((profile) => (
                    <ProfileCard key={profile.profileCode} profile={profile} />
                  ))}
                </div>

                {searchPagination.totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={searchPagination.page <= 1}
                      onClick={() =>
                        applyFilters({ ...filters, page: searchPagination.page - 1 })
                      }
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <span className="text-sm font-medium text-stone-600">
                      Page {searchPagination.page} of {searchPagination.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={searchPagination.page >= searchPagination.totalPages}
                      onClick={() =>
                        applyFilters({ ...filters, page: searchPagination.page + 1 })
                      }
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
