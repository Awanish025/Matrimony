import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Crown } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchMyShortlists, fetchWhoShortlistedMe } from '../services/memberApi.js';
import { ProfileCard } from '../components/home/ProfileCard.jsx';
import { Button } from '../components/common/Button.jsx';

export function ShortlistsPage() {
  const [tab, setTab] = useState('mine');
  const [myList, setMyList] = useState([]);
  const [admirers, setAdmirers] = useState([]);
  const [premiumGateMsg, setPremiumGateMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const mine = await fetchMyShortlists();
      setMyList(mine);
    } catch (err) {
      toast.error(err.message);
    }
    try {
      const who = await fetchWhoShortlistedMe();
      setAdmirers(who);
      setPremiumGateMsg('');
    } catch (err) {
      setPremiumGateMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const list = tab === 'mine' ? myList : admirers;

  return (
    <section className="bg-cream-50 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-cream-300 pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Saved Profiles
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900">
              Shortlisted Profiles
            </h1>
          </div>

          <div className="flex gap-2 rounded-xl border border-cream-300 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab('mine')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                tab === 'mine' ? 'bg-maroon-800 text-white' : 'text-stone-600'
              }`}
            >
              My Shortlist ({myList.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('admirers')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold ${
                tab === 'admirers' ? 'bg-maroon-800 text-white' : 'text-stone-600'
              }`}
            >
              <Crown className="h-4 w-4 text-gold-500" />
              Who Shortlisted Me
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-80 rounded-2xl" />
            ))}
          </div>
        ) : tab === 'admirers' && premiumGateMsg ? (
          <div className="rounded-2xl border border-gold-300 bg-white p-10 text-center shadow-card">
            <Crown className="mx-auto h-10 w-10 text-gold-600" />
            <h2 className="mt-3 font-display text-2xl font-bold text-maroon-900">
              Premium Feature: See Who Shortlisted You
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">{premiumGateMsg}</p>
            <Link to="/membership">
              <Button variant="gold" className="mt-6">
                Upgrade to Gold or Royal
              </Button>
            </Link>
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-2xl border border-cream-300 bg-white p-12 text-center shadow-card">
            <Bookmark className="mx-auto h-10 w-10 text-maroon-300" />
            <h2 className="mt-3 font-display text-2xl font-bold text-maroon-900">
              No Profiles Here Yet
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Shortlist promising profiles while browsing to review them later with your family.
            </p>
            <Link to="/search">
              <Button variant="primary" className="mt-5">
                Browse Profiles
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <ProfileCard
                key={p.profileCode}
                profile={{ ...p, isShortlisted: tab === 'mine' }}
                onActionComplete={load}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
