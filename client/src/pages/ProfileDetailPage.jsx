import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Ban,
  Briefcase,
  Flag,
  GraduationCap,
  Heart,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Sparkles,
  Users,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { fetchPublicProfileById } from '../services/publicApi.js';
import {
  blockMember,
  respondInterestRequest,
  sendProfileInterest,
  submitModerationReport,
  toggleServerShortlist,
  withdrawInterestRequest,
} from '../services/memberApi.js';
import { togglePreviewShortlist } from '../store/slices/uiSlice.js';
import { Button } from '../components/common/Button.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';
import { Input } from '../components/common/Input.jsx';

export function ProfileDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const shortlistedIds = useSelector((state) => state.ui.shortlistedIds);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [profile, setProfile] = useState(null);
  const [activePhoto, setActivePhoto] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [interestModalOpen, setInterestModalOpen] = useState(false);
  const [interestNote, setInterestNote] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [blockConfirmOpen, setBlockConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadProfile = () => {
    setLoading(true);
    fetchPublicProfileById(id)
      .then((data) => {
        setProfile(data);
        setActivePhoto(data.photos?.[0] || data.primaryPhoto);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="skeleton-shimmer h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-maroon-900">Profile Not Available</h1>
        <p className="mt-2 text-sm text-stone-600">{error || 'Unable to locate this profile.'}</p>
        <Link to="/search">
          <Button variant="primary" className="mt-6">
            Back to Search
          </Button>
        </Link>
      </div>
    );
  }

  const isShortlisted = isAuthenticated
    ? Boolean(profile.isShortlisted)
    : shortlistedIds.includes(profile.profileCode);

  const handleShortlist = async () => {
    if (!isAuthenticated) {
      dispatch(togglePreviewShortlist(profile.profileCode));
      toast.success(
        isShortlisted
          ? `Removed ${profile.displayName} from shortlist`
          : `Shortlisted ${profile.displayName}`
      );
      return;
    }

    try {
      const res = await toggleServerShortlist(profile.id || profile.profileCode);
      setProfile((prev) => ({ ...prev, isShortlisted: res.shortlisted }));
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSendInterest = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await sendProfileInterest(profile.id || profile.profileCode, interestNote);
      toast.success(res.message);
      setInterestModalOpen(false);
      setInterestNote('');
      loadProfile();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRespondInterest = async (action) => {
    if (!profile.interest?.id) return;
    setBusy(true);
    try {
      const res = await respondInterestRequest(profile.interest.id, action);
      toast.success(res.message);
      loadProfile();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleWithdraw = async () => {
    if (!profile.interest?.id) return;
    setBusy(true);
    try {
      const res = await withdrawInterestRequest(profile.interest.id);
      toast.success(res.message);
      loadProfile();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleBlock = async () => {
    if (!profile.userId) return;
    try {
      const res = await blockMember(profile.userId, 'Blocked from profile page');
      toast.success(res.message);
      setBlockConfirmOpen(false);
      navigate('/search');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await submitModerationReport({
        targetType: 'profile',
        targetUserId: profile.userId,
        targetProfileId: profile.id,
        reason: reportReason,
        details: reportDetails,
      });
      toast.success(res.message);
      setReportOpen(false);
      setReportReason('');
      setReportDetails('');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const photos = profile.photos?.length ? profile.photos : [profile.primaryPhoto];

  return (
    <section className="bg-cream-50 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/search"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-maroon-800 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Search Results
        </Link>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="sticky top-24 overflow-hidden rounded-2xl border border-cream-300 bg-white shadow-card">
              <div className="relative h-96 bg-cream-200">
                <img
                  src={activePhoto || profile.primaryPhoto}
                  alt={profile.displayName}
                  className="h-full w-full object-cover object-top"
                />
                {profile.isVerified && (
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-950/85 px-3 py-1 text-xs font-semibold text-emerald-100">
                    <BadgeCheck className="h-4 w-4 text-emerald-400" />
                    ID & Family Verified
                  </span>
                )}
                {typeof profile.compatibilityScore === 'number' && (
                  <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-maroon-900/90 px-3 py-1 text-xs font-semibold text-gold-200">
                    <Sparkles className="h-3.5 w-3.5 text-gold-300" />
                    {profile.compatibilityScore}% Match
                  </span>
                )}
              </div>

              {photos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto border-b border-cream-200 p-3">
                  {photos.map((url) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setActivePhoto(url)}
                      className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 ${
                        activePhoto === url ? 'border-maroon-800' : 'border-transparent opacity-70'
                      }`}
                    >
                      <img src={url} alt="Gallery" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-4 p-5">
                <div>
                  <h1 className="font-display text-3xl font-bold text-maroon-900">
                    {profile.displayName}
                  </h1>
                  <p className="text-xs font-medium text-stone-500">
                    Profile ID: {profile.profileCode} • Managed by {profile.profileCreatedBy}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge tone="maroon">{profile.age} Years</Badge>
                  <Badge tone="gold">{profile.height}</Badge>
                  <Badge tone="neutral">{profile.maritalStatus}</Badge>
                </div>

                {!profile.isSelf && (
                  <div className="space-y-2.5 pt-2">
                    {!profile.interest ? (
                      <Button
                        variant="primary"
                        className="w-full"
                        onClick={() =>
                          isAuthenticated ? setInterestModalOpen(true) : navigate('/login')
                        }
                      >
                        <Heart className="h-4 w-4" />
                        Express Interest
                      </Button>
                    ) : profile.interest.status === 'accepted' ? (
                      <Link to="/messages" className="block">
                        <Button variant="primary" className="w-full">
                          <MessageSquare className="h-4 w-4" />
                          Chat Now (Connected)
                        </Button>
                      </Link>
                    ) : profile.interest.direction === 'received' &&
                      profile.interest.status === 'pending' ? (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleRespondInterest('accept')}
                          disabled={busy}
                        >
                          Accept Interest
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRespondInterest('reject')}
                          disabled={busy}
                        >
                          Decline
                        </Button>
                      </div>
                    ) : profile.interest.direction === 'sent' &&
                      profile.interest.status === 'pending' ? (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={handleWithdraw}
                        disabled={busy}
                      >
                        Interest Sent (Withdraw)
                      </Button>
                    ) : (
                      <div className="rounded-xl bg-cream-100 p-2.5 text-center text-xs font-semibold text-stone-600">
                        Interest Status: {profile.interest.status.toUpperCase()}
                      </div>
                    )}

                    <Button variant="outline" className="w-full" onClick={handleShortlist}>
                      {isShortlisted ? 'Shortlisted' : 'Shortlist Profile'}
                    </Button>
                  </div>
                )}

                {profile.contactDetails ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-950">
                    <p className="font-semibold">Contact Details Unlocked</p>
                    <p className="mt-1.5 flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5" />
                      {profile.contactDetails.mobile}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5" />
                      {profile.contactDetails.email}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-gold-300/60 bg-gold-50/70 p-3.5 text-xs text-stone-700">
                    <div className="flex items-center gap-2 font-semibold text-maroon-900">
                      <Lock className="h-4 w-4 text-gold-700" />
                      Contact Privacy Protected
                    </div>
                    <p className="mt-1 leading-relaxed">
                      Mobile numbers and email addresses are never shown publicly and unlock only upon mutual interest acceptance (subject to user privacy settings).
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-cream-300 bg-white p-6 shadow-card">
              <h2 className="font-display text-2xl font-bold text-maroon-900">About</h2>
              <p className="mt-3 text-sm leading-relaxed text-stone-700">
                {profile.lifestyle?.aboutMe || 'Profile summary not added yet.'}
              </p>
              <div className="mt-4 grid gap-3 border-t border-cream-200 pt-4 text-sm sm:grid-cols-3">
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">
                    Sub-Community
                  </span>
                  <p className="font-semibold text-stone-800">{profile.subCommunity}</p>
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">
                    Native Place
                  </span>
                  <p className="font-semibold text-stone-800">{profile.nativePlace || 'Gujarat'}</p>
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">
                    Mother Tongue
                  </span>
                  <p className="font-semibold text-stone-800">{profile.motherTongue}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-cream-300 bg-white p-6 shadow-card">
              <div className="flex items-center gap-2 text-maroon-900">
                <GraduationCap className="h-5 w-5 text-gold-700" />
                <h2 className="font-display text-2xl font-bold">Education & Career</h2>
              </div>
              <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">
                    Highest Education
                  </span>
                  <p className="font-semibold text-stone-800">{profile.highestEducation}</p>
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">
                    College / University
                  </span>
                  <p className="font-semibold text-stone-800">{profile.college || 'N/A'}</p>
                </div>
                <div className="flex items-start gap-2">
                  <Briefcase className="mt-1 h-4 w-4 text-maroon-700" />
                  <div>
                    <span className="text-xs uppercase tracking-wider text-stone-400">
                      Occupation & Income
                    </span>
                    <p className="font-semibold text-stone-800">
                      {profile.occupation}
                      {profile.companyName ? ` at ${profile.companyName}` : ''}
                      {profile.annualIncome ? ` • ${profile.annualIncome}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-1 h-4 w-4 text-maroon-700" />
                  <div>
                    <span className="text-xs uppercase tracking-wider text-stone-400">
                      Work Location
                    </span>
                    <p className="font-semibold text-stone-800">
                      {profile.city}, {profile.state}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-cream-300 bg-white p-6 shadow-card">
              <div className="flex items-center gap-2 text-maroon-900">
                <Users className="h-5 w-5 text-gold-700" />
                <h2 className="font-display text-2xl font-bold">Family Background</h2>
              </div>
              <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">
                    Father’s Occupation
                  </span>
                  <p className="font-semibold text-stone-800">
                    {profile.family?.fatherOccupation || 'Not specified'}
                  </p>
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">
                    Mother’s Occupation
                  </span>
                  <p className="font-semibold text-stone-800">
                    {profile.family?.motherOccupation || 'Not specified'}
                  </p>
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">Siblings</span>
                  <p className="font-semibold text-stone-800">
                    {profile.family?.brothers || 0} Brother(s), {profile.family?.sisters || 0}{' '}
                    Sister(s)
                  </p>
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">
                    Family Type & Values
                  </span>
                  <p className="font-semibold text-stone-800">
                    {profile.family?.familyType || 'Nuclear'} •{' '}
                    {profile.family?.familyValues || 'Moderate'}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-cream-300 bg-white p-6 shadow-card">
              <div className="flex items-center gap-2 text-maroon-900">
                <Sparkles className="h-5 w-5 text-gold-700" />
                <h2 className="font-display text-2xl font-bold">
                  Lifestyle & Partner Preferences
                </h2>
              </div>
              <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">Diet</span>
                  <p className="font-semibold text-stone-800">{profile.lifestyle?.diet}</p>
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">
                    Smoking / Drinking
                  </span>
                  <p className="font-semibold text-stone-800">
                    {profile.lifestyle?.smoking} / {profile.lifestyle?.drinking}
                  </p>
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-400">
                    Preferred Age
                  </span>
                  <p className="font-semibold text-stone-800">
                    {profile.partnerPreferences?.ageRange}
                  </p>
                </div>
              </div>
              <p className="mt-4 border-t border-cream-200 pt-4 text-sm text-stone-700">
                <span className="font-semibold text-maroon-900">Partner Expectations: </span>
                {profile.partnerPreferences?.expectations || 'Open to compatible values.'}
              </p>
            </div>

            {isAuthenticated && !profile.isSelf && (
              <div className="flex flex-wrap justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setBlockConfirmOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-red-700"
                >
                  <Ban className="h-3.5 w-3.5" />
                  Block User
                </button>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-maroon-800"
                >
                  <Flag className="h-3.5 w-3.5" />
                  Report Profile
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={interestModalOpen}
        onClose={() => setInterestModalOpen(false)}
        title={`Express Interest in ${profile.displayName}`}
      >
        <form onSubmit={handleSendInterest} className="space-y-4">
          <p className="text-sm text-stone-600">
            Add an optional warm introduction note for {profile.displayName} and their family.
          </p>
          <textarea
            rows={3}
            placeholder="Namaste, our family liked your profile and would love to connect..."
            value={interestNote}
            onChange={(e) => setInterestNote(e.target.value)}
            maxLength={500}
            className="w-full rounded-xl border border-cream-300 p-3 text-sm focus:border-maroon-700 focus:outline-none"
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setInterestModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={busy}>
              {busy ? 'Sending...' : 'Send Interest'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        title={`Report ${profile.displayName}`}
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <Input
            label="Reason"
            placeholder="e.g. Misleading details, inappropriate photo, spam"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            required
          />
          <textarea
            rows={3}
            placeholder="Additional details for our moderation team..."
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            className="w-full rounded-xl border border-cream-300 p-3 text-sm focus:border-maroon-700 focus:outline-none"
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={blockConfirmOpen}
        onClose={() => setBlockConfirmOpen(false)}
        onConfirm={handleBlock}
        title={`Block ${profile.displayName}?`}
        description="Blocked members cannot view your profile, send interests, or message you. You can unblock them anytime from Account Settings."
        confirmLabel="Yes, Block Member"
      />
    </section>
  );
}
