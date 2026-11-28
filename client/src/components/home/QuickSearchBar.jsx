import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin } from 'lucide-react';
import {
  AGE_OPTIONS,
  EDUCATION_OPTIONS,
  LOCATION_SUGGESTIONS,
  LOOKING_FOR_OPTIONS,
} from '../../data/constants.js';
import { Button } from '../common/Button.jsx';

export function QuickSearchBar() {
  const navigate = useNavigate();
  const [lookingFor, setLookingFor] = useState('bride');
  const [minAge, setMinAge] = useState('23');
  const [maxAge, setMaxAge] = useState('30');
  const [education, setEducation] = useState('All');
  const [location, setLocation] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const safeMin = Number(minAge) <= Number(maxAge) ? minAge : maxAge;
    const safeMax = Number(maxAge) >= Number(minAge) ? maxAge : minAge;

    const params = new URLSearchParams({
      lookingFor,
      minAge: safeMin,
      maxAge: safeMax,
    });
    if (education && education !== 'All') params.set('education', education);
    if (location.trim()) params.set('location', location.trim());

    navigate(`/search?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="w-full rounded-2xl border border-gold-300/50 bg-cream-50/95 p-4 shadow-2xl backdrop-blur-md sm:p-5"
      aria-label="Quick Partner Search"
    >
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-2">
          <label
            htmlFor="qs-looking-for"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-maroon-900"
          >
            I’m looking for
          </label>
          <select
            id="qs-looking-for"
            value={lookingFor}
            onChange={(e) => setLookingFor(e.target.value)}
            className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-sm font-medium text-stone-800 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
          >
            {LOOKING_FOR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-maroon-900">
            Age Range
          </span>
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Minimum Age"
              value={minAge}
              onChange={(e) => setMinAge(e.target.value)}
              className="w-full rounded-xl border border-cream-300 bg-white px-2.5 py-2.5 text-sm text-stone-800 focus:border-maroon-700 focus:outline-none"
            >
              {AGE_OPTIONS.map((opt) => (
                <option key={`min-${opt.value}`} value={opt.value}>
                  {opt.value} yrs
                </option>
              ))}
            </select>
            <select
              aria-label="Maximum Age"
              value={maxAge}
              onChange={(e) => setMaxAge(e.target.value)}
              className="w-full rounded-xl border border-cream-300 bg-white px-2.5 py-2.5 text-sm text-stone-800 focus:border-maroon-700 focus:outline-none"
            >
              {AGE_OPTIONS.map((opt) => (
                <option key={`max-${opt.value}`} value={opt.value}>
                  to {opt.value} yrs
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="lg:col-span-3">
          <label
            htmlFor="qs-education"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-maroon-900"
          >
            Education
          </label>
          <select
            id="qs-education"
            value={education}
            onChange={(e) => setEducation(e.target.value)}
            className="w-full rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-sm text-stone-800 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
          >
            {EDUCATION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="qs-location"
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-maroon-900"
          >
            Location
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-maroon-700/70" />
            <input
              id="qs-location"
              type="text"
              list="patel-cities"
              placeholder="City or State"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-cream-300 bg-white py-2.5 pl-9 pr-3 text-sm text-stone-800 placeholder:text-stone-400 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
            />
            <datalist id="patel-cities">
              {LOCATION_SUGGESTIONS.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <Button type="submit" variant="gold" className="w-full py-2.5 text-sm">
            <Search className="h-4 w-4" />
            Search Matches
          </Button>
        </div>
      </div>
    </form>
  );
}
