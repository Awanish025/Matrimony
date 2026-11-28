import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Briefcase,
  GraduationCap,
  Heart,
  MapPin,
  Crown,
  Sparkles,
  Send,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { togglePreviewShortlist } from '../../store/slices/uiSlice.js';
import { sendProfileInterest, toggleServerShortlist } from '../../services/memberApi.js';
import { Card } from '../common/Card.jsx';
import { Button } from '../common/Button.jsx';

export function ProfileCard({ profile, onActionComplete }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const shortlistedIds = useSelector((state) => state.ui.shortlistedIds);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [serverShortlisted, setServerShortlisted] = useState(
    Boolean(profile.isShortlisted)
  );
  const [interestSent, setInterestSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const isShortlisted = isAuthenticated
    ? serverShortlisted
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
      setServerShortlisted(res.shortlisted);
      toast.success(res.message);
      if (onActionComplete) onActionComplete();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSendInterest = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to send an official matrimonial interest.');
      navigate('/login');
      return;
    }

    setBusy(true);
    try {
      const res = await sendProfileInterest(profile.id || profile.profileCode);
      setInterestSent(true);
      toast.success(res.message);
      if (onActionComplete) onActionComplete();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card hover className="group flex flex-col overflow-hidden">
      <div className="relative h-72 overflow-hidden bg-cream-200">
        <img
          src={profile.primaryPhoto}
          alt={`${profile.displayName} portrait`}
          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-maroon-950/85 via-maroon-950/30 to-transparent" />

        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
          {profile.isVerified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950/85 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 backdrop-blur-sm">
              <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
              Verified
            </span>
          )}
          {profile.membershipTier === 'royal' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-500/95 px-2.5 py-1 text-[11px] font-bold text-maroon-950 shadow-sm">
              <Crown className="h-3 w-3" />
              Royal
            </span>
          )}
          {typeof profile.compatibilityScore === 'number' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-maroon-900/90 px-2.5 py-1 text-[11px] font-semibold text-gold-200 backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-gold-300" />
              {profile.compatibilityScore}% Match
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleShortlist}
          aria-label={isShortlisted ? 'Remove from shortlist' : 'Shortlist profile'}
          className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition ${
            isShortlisted
              ? 'border-maroon-700 bg-maroon-800 text-gold-300'
              : 'border-white/50 bg-black/35 text-white hover:bg-maroon-800'
          }`}
        >
          <Heart className={`h-4 w-4 ${isShortlisted ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-cream-50">
          <div>
            <h3 className="font-display text-2xl font-bold leading-tight">
              {profile.displayName}
            </h3>
            <p className="text-xs font-medium text-gold-200">
              {profile.age} Yrs • {profile.height} • {profile.subCommunity}
            </p>
          </div>
          <span className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-medium backdrop-blur-sm">
            {profile.profileCode}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2.5 text-sm text-stone-600">
          <div className="flex items-start gap-2.5">
            <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-maroon-700" />
            <span className="line-clamp-1 font-medium text-stone-800">
              {profile.highestEducation}
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-maroon-700" />
            <span className="line-clamp-1">{profile.occupation}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-maroon-700" />
            <span className="line-clamp-1">
              {profile.city}, {profile.state}
              {profile.nativePlace ? ` • Native: ${profile.nativePlace.split(',')[0]}` : ''}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 border-t border-cream-200 pt-4">
          <Link to={`/profile/${profile.profileCode}`} className="flex-1">
            <Button variant="primary" size="sm" className="w-full">
              View Profile
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSendInterest}
            disabled={busy || interestSent}
            title="Send Interest"
          >
            <Send className="h-3.5 w-3.5" />
            {interestSent ? 'Sent' : 'Interest'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
