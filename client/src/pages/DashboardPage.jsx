import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  BadgeCheck,
  Bookmark,
  Crown,
  Eye,
  Heart,
  Inbox,
  Send,
  ShieldCheck,
  Sparkles,
  UserCog,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchUserDashboard, submitVerificationRequest } from '../services/memberApi.js';
import { ProfileCard } from '../components/home/ProfileCard.jsx';
import { Button } from '../components/common/Button.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { Input } from '../components/common/Input.jsx';

export function DashboardPage() {
  const { user } = useSelector((state) => state.auth);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [docNote, setDocNote] = useState('');
  const [submittingVerify, setSubmittingVerify] = useState(false);

  const load = () => {
    setLoading(true);
    fetchUserDashboard()
      .then((data) => setDashboard(data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleRequestVerification = async (e) => {
    e.preventDefault();
    setSubmittingVerify(true);
    try {
      await submitVerificationRequest(docNote);
      toast.success('Verification request submitted to our Samaj moderation team.');
      setVerifyOpen(false);
      setDocNote('');
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingVerify(false);
    }
  };

  if (loading || !dashboard) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-shimmer h-32 rounded-2xl" />
          ))}
        </div>
        <div className="skeleton-shimmer mt-8 h-80 rounded-2xl" />
      </div>
    );
  }

  const { myProfile, stats, recommendedMatches, recentlyJoined, recentProfileViews } = dashboard;

  return (
    <section className="bg-cream-50 py-10 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Welcome Banner */}
        <div className="rounded-2xl border border-gold-300/60 bg-gradient-to-br from-maroon-900 to-maroon-950 p-6 text-cream-50 shadow-card sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-center gap-4">
              <img
                src={myProfile.primaryPhoto}
                alt={myProfile.displayName}
                className="h-20 w-20 rounded-2xl object-cover ring-2 ring-gold-400"
              />
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                  {myProfile.profileCode} • {stats.membershipTier.toUpperCase()} MEMBER
                </span>
                <h1 className="mt-1 font-display text-3xl font-bold">
                  Namaste, {user?.fullName || myProfile.displayName}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  {stats.isVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 font-semibold text-emerald-200">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      ID Verified Profile
                    </span>
                  ) : stats.verificationStatus === 'pending' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold-400/20 px-3 py-1 font-semibold text-gold-200">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verification Under Review
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setVerifyOpen(true)}
                      className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 font-semibold text-gold-200 hover:bg-white/25"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Request Profile Verification
                    </button>
                  )}
                  {!user?.isEmailVerified && (
                    <Link
                      to="/verify-account"
                      className="rounded-full bg-amber-500/25 px-3 py-1 font-semibold text-amber-100 underline"
                    >
                      Verify Email / Mobile OTP
                    </Link>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/profile/wizard">
                <Button variant="gold" size="sm">
                  <UserCog className="h-4 w-4" />
                  Edit Profile ({stats.completionPercentage}%)
                </Button>
              </Link>
              <Link to="/membership">
                <Button variant="outlineLight" size="sm">
                  <Crown className="h-4 w-4" />
                  {stats.membershipTier === 'free' ? 'Upgrade Plan' : 'Manage Plan'}
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-1.5 flex justify-between text-xs text-cream-200">
              <span>Profile Completion</span>
              <span>{stats.completionPercentage}% Complete</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-maroon-950/60">
              <div
                className="h-full rounded-full bg-gold-400 transition-all duration-500"
                style={{ width: `${stats.completionPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/interests"
            className="rounded-2xl border border-cream-300 bg-white p-5 shadow-card transition hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between text-maroon-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Received Interests
              </span>
              <Inbox className="h-5 w-5 text-gold-600" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-maroon-900">
              {stats.receivedPendingCount}
            </p>
            <p className="mt-1 text-xs text-stone-500">Pending your response</p>
          </Link>

          <Link
            to="/messages"
            className="rounded-2xl border border-cream-300 bg-white p-5 shadow-card transition hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between text-maroon-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Accepted Connections
              </span>
              <Heart className="h-5 w-5 text-maroon-700" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-maroon-900">
              {stats.acceptedCount}
            </p>
            <p className="mt-1 text-xs text-stone-500">Chat & contact unlocked</p>
          </Link>

          <Link
            to="/shortlists"
            className="rounded-2xl border border-cream-300 bg-white p-5 shadow-card transition hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between text-maroon-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Shortlisted Profiles
              </span>
              <Bookmark className="h-5 w-5 text-gold-600" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-maroon-900">
              {stats.shortlistCount}
            </p>
            <p className="mt-1 text-xs text-stone-500">Saved for family review</p>
          </Link>

          <div className="rounded-2xl border border-cream-300 bg-white p-5 shadow-card">
            <div className="flex items-center justify-between text-maroon-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Profile Views
              </span>
              <Eye className="h-5 w-5 text-maroon-700" />
            </div>
            <p className="mt-2 font-display text-3xl font-bold text-maroon-900">
              {stats.profileViewsCount}
            </p>
            <p className="mt-1 text-xs text-stone-500">Members viewed your profile</p>
          </div>
        </div>

        {/* Recommended Matches */}
        <div>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
                <Sparkles className="h-3.5 w-3.5" />
                Preference-Based Discovery
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-maroon-900 sm:text-3xl">
                Recommended Matches For You
              </h2>
            </div>
            <Link to="/search?sort=compatibility">
              <Button variant="outline" size="sm">
                Explore All Matches
              </Button>
            </Link>
          </div>

          {recommendedMatches.length === 0 ? (
            <div className="rounded-2xl border border-cream-300 bg-white p-8 text-center text-sm text-stone-600">
              Complete your partner preferences in the wizard to refine match recommendations.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recommendedMatches.map((profile) => (
                <ProfileCard key={profile.profileCode} profile={profile} />
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity Grids */}
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-cream-300 bg-white p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-maroon-900">
                Who Viewed Your Profile
              </h3>
              <span className="text-xs text-stone-500">Recent visitors</span>
            </div>
            {recentProfileViews.length === 0 ? (
              <p className="text-sm text-stone-500">No recent profile views recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {recentProfileViews.map((v, idx) => (
                  <Link
                    key={idx}
                    to={`/profile/${v.profile.profileCode}`}
                    className="flex items-center justify-between rounded-xl border border-cream-200 p-3 transition hover:bg-cream-50"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={v.profile.primaryPhoto}
                        alt={v.profile.displayName}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-maroon-900">
                          {v.profile.displayName}
                        </p>
                        <p className="text-xs text-stone-500">
                          {v.profile.age} Yrs • {v.profile.occupation} • {v.profile.city}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-stone-400">
                      {new Date(v.viewedAt).toLocaleDateString('en-IN')}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-cream-300 bg-white p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-maroon-900">
                Recently Joined Patel Members
              </h3>
              <Link to="/search?sort=newest" className="text-xs font-semibold text-maroon-800 hover:underline">
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {recentlyJoined.slice(0, 4).map((p) => (
                <Link
                  key={p.profileCode}
                  to={`/profile/${p.profileCode}`}
                  className="flex items-center justify-between rounded-xl border border-cream-200 p-3 transition hover:bg-cream-50"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={p.primaryPhoto}
                      alt={p.displayName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-maroon-900">{p.displayName}</p>
                      <p className="text-xs text-stone-500">
                        {p.age} Yrs • {p.highestEducation} • {p.city}
                      </p>
                    </div>
                  </div>
                  <Send className="h-4 w-4 text-maroon-700" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={verifyOpen}
        onClose={() => setVerifyOpen(false)}
        title="Request Profile Verification"
      >
        <form onSubmit={handleRequestVerification} className="space-y-4">
          <p className="text-sm text-stone-600">
            Provide your government ID type and reference note (e.g. Aadhaar last 4 digits or Passport reference) for manual Samaj verification. Never enter full sensitive ID numbers.
          </p>
          <Input
            label="Verification Reference Note"
            placeholder="e.g. Aadhaar verified - Name matches Gujarat university degree"
            value={docNote}
            onChange={(e) => setDocNote(e.target.value)}
            required
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setVerifyOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submittingVerify}>
              {submittingVerify ? 'Submitting...' : 'Submit for Review'}
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
