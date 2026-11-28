import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Crown,
  Flag,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  adminRemoveProfilePhoto,
  fetchAdminReports,
  fetchAdminStats,
  fetchAdminSubscriptions,
  fetchAdminUsers,
  fetchVerificationQueue,
  resolveAdminReport,
  submitVerificationDecision,
  toggleAdminFeatured,
  updateAdminPlan,
  updateAdminUserStatus,
} from '../services/adminApi.js';
import { fetchMembershipPlans } from '../services/publicApi.js';
import { Button } from '../components/common/Button.jsx';
import { Badge } from '../components/common/Badge.jsx';

export function AdminDashboardPage() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [reports, setReports] = useState([]);
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [st, usr, ver, rep, pln, sub] = await Promise.all([
        fetchAdminStats(),
        fetchAdminUsers({ limit: 30 }),
        fetchVerificationQueue('all'),
        fetchAdminReports(),
        fetchMembershipPlans(),
        fetchAdminSubscriptions(),
      ]);
      setStats(st);
      setUsers(usr.data);
      setVerifications(ver);
      setReports(rep);
      setPlans(pln);
      setSubscriptions(sub);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleToggleUserStatus = async (u) => {
    const nextStatus = u.accountStatus === 'active' ? 'suspended' : 'active';
    try {
      const res = await updateAdminUserStatus(
        u.id,
        nextStatus,
        nextStatus === 'suspended' ? 'Suspended by admin moderation' : ''
      );
      toast.success(res.message);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleVerifyDecision = async (profileId, decision) => {
    try {
      const res = await submitVerificationDecision(
        profileId,
        decision,
        decision === 'reject' ? 'Please provide clearer ID details' : ''
      );
      toast.success(res.message);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleFeatured = async (profileId) => {
    try {
      const res = await toggleAdminFeatured(profileId);
      toast.success(res.message);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRemovePhoto = async (profileId, photoUrl) => {
    try {
      const res = await adminRemoveProfilePhoto(profileId, photoUrl);
      toast.success(res.message);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReportResolve = async (reportId, status, suspendTargetUser = false) => {
    try {
      const res = await resolveAdminReport(reportId, {
        status,
        adminNote: `Reviewed by admin (${status})`,
        suspendTargetUser,
      });
      toast.success(res.message);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePlanSave = async (plan) => {
    try {
      const res = await updateAdminPlan(plan.code, {
        priceInr: Number(plan.priceInr),
        dailyInterestLimit: Number(plan.dailyInterestLimit),
        billingCycle: plan.billingCycle,
      });
      toast.success(res.message);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <section className="bg-cream-50 py-10 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream-300 pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Admin Control Center
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900">
              Patel Matrimony Administration
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'users', label: `Users (${users.length})` },
              { id: 'verifications', label: 'Verifications & Photos' },
              { id: 'reports', label: `Reports (${reports.length})` },
              { id: 'plans', label: 'Plans & Revenue' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  tab === item.id
                    ? 'bg-maroon-800 text-white'
                    : 'border border-cream-300 bg-white text-stone-700 hover:bg-cream-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {loading || !stats ? (
          <div className="skeleton-shimmer h-64 rounded-2xl" />
        ) : (
          <>
            {tab === 'overview' && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Total Users', value: stats.totalUsers, icon: Users },
                  {
                    label: 'Male / Female Profiles',
                    value: `${stats.maleProfiles} / ${stats.femaleProfiles}`,
                    icon: Sparkles,
                  },
                  { label: 'Verified Profiles', value: stats.verifiedProfiles, icon: BadgeCheck },
                  {
                    label: 'Pending Verifications',
                    value: stats.pendingVerifications,
                    icon: ShieldAlert,
                  },
                  { label: 'Open Reports', value: stats.openReports, icon: Flag },
                  {
                    label: 'Active Subscriptions',
                    value: stats.activeSubscriptions,
                    icon: Crown,
                  },
                  {
                    label: 'Subscription Revenue',
                    value: `₹${(stats.totalRevenueInr || 0).toLocaleString('en-IN')}`,
                    icon: Crown,
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-2xl border border-cream-300 bg-white p-5 shadow-card"
                  >
                    <div className="flex items-center justify-between text-stone-500">
                      <span className="text-xs font-semibold uppercase tracking-wider">
                        {card.label}
                      </span>
                      <card.icon className="h-4 w-4 text-gold-700" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-bold text-maroon-900">
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'users' && (
              <div className="overflow-x-auto rounded-2xl border border-cream-300 bg-white shadow-card">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-cream-200 bg-cream-50 text-xs uppercase text-stone-500">
                    <tr>
                      <th className="px-4 py-3">Member</th>
                      <th className="px-4 py-3">Role / Tier</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Featured</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-100">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-maroon-900">{u.fullName}</p>
                          <p className="text-xs text-stone-500">{u.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={u.role === 'admin' ? 'gold' : 'neutral'}>
                            {u.role} • {u.membershipTier}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={u.accountStatus === 'active' ? 'success' : 'maroon'}>
                            {u.accountStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {u.profile && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleToggleFeatured(u.profile._id)}
                            >
                              {u.profile.isFeatured ? 'Featured ✓' : 'Make Featured'}
                            </Button>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {u.role !== 'admin' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleToggleUserStatus(u)}
                            >
                              {u.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'verifications' && (
              <div className="space-y-4">
                {verifications.map((prof) => (
                  <div
                    key={prof._id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-cream-300 bg-white p-5 shadow-card md:flex-row md:items-center"
                  >
                    <div className="flex items-start gap-4">
                      <img
                        src={prof.primaryPhoto}
                        alt={prof.displayName}
                        className="h-16 w-16 rounded-xl object-cover"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-display text-xl font-bold text-maroon-900">
                            {prof.displayName} ({prof.profileCode})
                          </p>
                          <Badge
                            tone={
                              prof.verificationStatus === 'verified'
                                ? 'success'
                                : prof.verificationStatus === 'pending'
                                  ? 'gold'
                                  : 'neutral'
                            }
                          >
                            {prof.verificationStatus}
                          </Badge>
                        </div>
                        <p className="text-xs text-stone-600">
                          {prof.city}, {prof.state} • {prof.highestEducation}
                        </p>
                        {prof.verificationDocumentNote && (
                          <p className="mt-1 text-xs text-maroon-800">
                            Verification Note: {prof.verificationDocumentNote}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap gap-2">
                          {(prof.photos || []).map((url) => (
                            <div key={url} className="flex items-center gap-1 rounded-lg border border-cream-300 p-1">
                              <img src={url} alt="" className="h-8 w-8 rounded object-cover" />
                              <button
                                type="button"
                                onClick={() => handleRemovePhoto(prof._id, url)}
                                className="text-red-600 hover:text-red-800"
                                title="Remove inappropriate photo"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleVerifyDecision(prof._id, 'approve')}
                      >
                        Approve Verified
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleVerifyDecision(prof._id, 'reject')}
                      >
                        Reject
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleFeatured(prof._id)}
                      >
                        {prof.isFeatured ? 'Unfeature' : 'Feature on Home'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'reports' && (
              <div className="space-y-4">
                {reports.length === 0 ? (
                  <div className="rounded-2xl border border-cream-300 bg-white p-10 text-center text-sm text-stone-500">
                    No moderation reports submitted.
                  </div>
                ) : (
                  reports.map((rep) => (
                    <div
                      key={rep._id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-cream-300 bg-white p-5 shadow-card md:flex-row md:items-center"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge tone={rep.status === 'open' ? 'maroon' : 'neutral'}>
                            {rep.status.toUpperCase()}
                          </Badge>
                          <span className="text-xs font-semibold uppercase text-stone-500">
                            {rep.targetType} report
                          </span>
                        </div>
                        <p className="mt-1 font-semibold text-maroon-900">{rep.reason}</p>
                        <p className="text-xs text-stone-600">
                          Target: {rep.targetUserId?.fullName} ({rep.targetProfileId?.profileCode || 'Message'}) • Reported by {rep.reporterUserId?.fullName}
                        </p>
                        {rep.details && <p className="mt-1 text-xs text-stone-500">{rep.details}</p>}
                      </div>

                      {rep.status === 'open' && (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReportResolve(rep._id, 'dismissed', false)}
                          >
                            Dismiss
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleReportResolve(rep._id, 'resolved', true)}
                          >
                            Resolve & Suspend User
                          </Button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'plans' && (
              <div className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                  {plans.map((plan, idx) => (
                    <div
                      key={plan.code}
                      className="space-y-3 rounded-2xl border border-cream-300 bg-white p-5 shadow-card"
                    >
                      <h3 className="font-display text-xl font-bold text-maroon-900">
                        {plan.name} ({plan.code})
                      </h3>
                      <div>
                        <label className="text-xs font-semibold text-stone-500">Price (INR)</label>
                        <input
                          type="number"
                          value={plan.priceInr}
                          onChange={(e) => {
                            const next = [...plans];
                            next[idx] = { ...plan, priceInr: e.target.value };
                            setPlans(next);
                          }}
                          className="mt-1 w-full rounded-xl border border-cream-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-stone-500">
                          Daily Interest Limit
                        </label>
                        <input
                          type="number"
                          value={plan.dailyInterestLimit}
                          onChange={(e) => {
                            const next = [...plans];
                            next[idx] = { ...plan, dailyInterestLimit: e.target.value };
                            setPlans(next);
                          }}
                          className="mt-1 w-full rounded-xl border border-cream-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full"
                        onClick={() => handlePlanSave(plan)}
                      >
                        Save Plan Config
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-cream-300 bg-white p-5 shadow-card">
                  <h3 className="mb-3 font-display text-xl font-bold text-maroon-900">
                    Recent Subscriptions ({subscriptions.length})
                  </h3>
                  {subscriptions.length === 0 ? (
                    <p className="text-sm text-stone-500">No subscription orders recorded yet.</p>
                  ) : (
                    <div className="space-y-2 text-sm">
                      {subscriptions.map((s) => (
                        <div
                          key={s._id}
                          className="flex items-center justify-between rounded-xl border border-cream-200 px-4 py-2.5"
                        >
                          <span>
                            {s.userId?.fullName || 'Member'} — <strong>{s.planName}</strong> (₹
                            {s.amountInr})
                          </span>
                          <Badge tone={s.status === 'active' ? 'success' : 'neutral'}>
                            {s.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
