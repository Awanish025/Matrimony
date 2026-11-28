import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, Inbox, Send, X } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchReceivedInterests,
  fetchSentInterests,
  respondInterestRequest,
  withdrawInterestRequest,
} from '../services/memberApi.js';
import { Button } from '../components/common/Button.jsx';
import { Badge } from '../components/common/Badge.jsx';

export function InterestsPage() {
  const [tab, setTab] = useState('received');
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rec, snt] = await Promise.all([fetchReceivedInterests(), fetchSentInterests()]);
      setReceived(rec);
      setSent(snt);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRespond = async (id, action) => {
    try {
      const res = await respondInterestRequest(id, action);
      toast.success(res.message);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleWithdraw = async (id) => {
    try {
      const res = await withdrawInterestRequest(id);
      toast.success(res.message);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const items = tab === 'received' ? received : sent;

  return (
    <section className="bg-cream-50 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-cream-300 pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Connection Requests
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900">
              Matrimonial Interests
            </h1>
          </div>

          <div className="flex gap-2 rounded-xl border border-cream-300 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab('received')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold ${
                tab === 'received' ? 'bg-maroon-800 text-white' : 'text-stone-600 hover:bg-cream-100'
              }`}
            >
              <Inbox className="h-4 w-4" />
              Received ({received.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('sent')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold ${
                tab === 'sent' ? 'bg-maroon-800 text-white' : 'text-stone-600 hover:bg-cream-100'
              }`}
            >
              <Send className="h-4 w-4" />
              Sent ({sent.length})
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-28 rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-cream-300 bg-white p-12 text-center shadow-card">
            <Heart className="mx-auto h-10 w-10 text-maroon-300" />
            <h2 className="mt-3 font-display text-2xl font-bold text-maroon-900">
              No {tab === 'received' ? 'Received' : 'Sent'} Interests Yet
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Explore verified Patel profiles and express interest when you find a promising match.
            </p>
            <Link to="/search">
              <Button variant="primary" className="mt-5">
                Search Profiles
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const p = tab === 'received' ? item.senderProfileId : item.receiverProfileId;
              if (!p) return null;
              return (
                <div
                  key={item._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-cream-300 bg-white p-5 shadow-card sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={p.primaryPhoto}
                      alt={p.displayName}
                      className="h-16 w-16 rounded-xl object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/profile/${p.profileCode}`}
                          className="font-display text-xl font-bold text-maroon-900 hover:underline"
                        >
                          {p.displayName}
                        </Link>
                        <Badge
                          tone={
                            item.status === 'accepted'
                              ? 'success'
                              : item.status === 'pending'
                                ? 'gold'
                                : 'neutral'
                          }
                        >
                          {item.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-xs text-stone-600">
                        {p.age} Yrs • {p.height} • {p.highestEducation} • {p.city}, {p.state}
                      </p>
                      {item.message && (
                        <p className="mt-1.5 rounded-lg bg-cream-50 px-3 py-1.5 text-xs italic text-stone-700">
                          “{item.message}”
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/profile/${p.profileCode}`}>
                      <Button variant="ghost" size="sm">
                        View Profile
                      </Button>
                    </Link>
                    {tab === 'received' && item.status === 'pending' && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleRespond(item._id, 'accept')}
                        >
                          <Check className="h-4 w-4" />
                          Accept
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRespond(item._id, 'reject')}
                        >
                          <X className="h-4 w-4" />
                          Decline
                        </Button>
                      </>
                    )}
                    {tab === 'sent' && item.status === 'pending' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleWithdraw(item._id)}
                      >
                        Withdraw
                      </Button>
                    )}
                    {item.status === 'accepted' && (
                      <Link to="/messages">
                        <Button variant="primary" size="sm">
                          Open Chat
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
