import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Check, Crown, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchMembershipPlans } from '../services/publicApi.js';
import {
  createSubscriptionOrder,
  fetchMySubscription,
  verifySubscriptionOrder,
} from '../services/memberApi.js';
import { setAuthUser } from '../store/slices/authSlice.js';
import { Button } from '../components/common/Button.jsx';
import { Modal } from '../components/common/Modal.jsx';

export function MembershipPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [plans, setPlans] = useState([]);
  const [subInfo, setSubInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const [processing, setProcessing] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [p, s] = await Promise.all([fetchMembershipPlans(), fetchMySubscription()]);
      setPlans(p);
      setSubInfo(s);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStartUpgrade = async (planCode) => {
    if (planCode === 'free') return;
    setProcessing(true);
    try {
      const order = await createSubscriptionOrder(planCode);
      if (order.gateway === 'razorpay' && window.Razorpay && order.razorpayKeyId) {
        const rzp = new window.Razorpay({
          key: order.razorpayKeyId,
          amount: order.amountPaise,
          currency: order.currency,
          name: 'Patel Matrimony',
          description: `${order.planName} Membership`,
          order_id: order.orderId,
          handler: async (response) => {
            const verified = await verifySubscriptionOrder({
              subscriptionId: order.subscriptionId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success(verified.message);
            dispatch(setAuthUser({ ...user, membershipTier: verified.data.membershipTier }));
            load();
          },
        });
        rzp.open();
      } else {
        setCheckoutOrder(order);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleSandboxConfirm = async () => {
    if (!checkoutOrder) return;
    setProcessing(true);
    try {
      const verified = await verifySubscriptionOrder({
        subscriptionId: checkoutOrder.subscriptionId,
        razorpayOrderId: checkoutOrder.orderId,
        razorpayPaymentId: `pay_sandbox_${Date.now()}`,
        razorpaySignature: `sig_sandbox_${Date.now()}`,
      });
      toast.success(verified.message);
      dispatch(
        setAuthUser({
          ...user,
          membershipTier: verified.data.membershipTier,
          membershipExpiresAt: verified.data.expiresAt,
        })
      );
      setCheckoutOrder(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <section className="bg-cream-50 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold-300 bg-white p-6 shadow-card">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Membership Status
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900">
              Current Plan: {(subInfo?.currentTier || user?.membershipTier || 'free').toUpperCase()}
            </h1>
            {subInfo?.expiresAt && (
              <p className="mt-1 text-xs text-stone-600">
                Active until {new Date(subInfo.expiresAt).toLocaleDateString('en-IN')}
              </p>
            )}
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-4 w-4" />
            Razorpay-Ready Secure Checkout
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-96 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => {
              const isCurrent = (subInfo?.currentTier || 'free') === plan.code;
              return (
                <div
                  key={plan.code}
                  className={`flex flex-col justify-between rounded-2xl border p-6 shadow-card ${
                    plan.isPopular
                      ? 'border-gold-400 bg-gradient-to-b from-maroon-900 to-maroon-950 text-cream-50'
                      : 'border-cream-300 bg-white text-stone-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-2xl font-bold">{plan.name}</h2>
                      {plan.code !== 'free' && <Crown className="h-5 w-5 text-gold-400" />}
                    </div>
                    <p
                      className={`mt-1 text-xs ${
                        plan.isPopular ? 'text-cream-200' : 'text-stone-500'
                      }`}
                    >
                      {plan.tagline}
                    </p>
                    <p className="mt-5 font-display text-4xl font-bold">
                      {plan.priceInr === 0 ? 'Free' : `₹${plan.priceInr.toLocaleString('en-IN')}`}
                    </p>
                    <p
                      className={`text-xs ${
                        plan.isPopular ? 'text-gold-200' : 'text-stone-500'
                      }`}
                    >
                      {plan.billingCycle} • {plan.dailyInterestLimit} daily interests
                    </p>

                    <ul className="mt-6 space-y-2.5 text-sm">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    {isCurrent ? (
                      <Button variant="outline" className="w-full" disabled>
                        Active Plan
                      </Button>
                    ) : plan.code === 'free' ? (
                      <Button variant="ghost" className="w-full" disabled>
                        Base Plan
                      </Button>
                    ) : (
                      <Button
                        variant={plan.isPopular ? 'gold' : 'primary'}
                        className="w-full"
                        disabled={processing}
                        onClick={() => handleStartUpgrade(plan.code)}
                      >
                        Upgrade to {plan.name}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(checkoutOrder)}
        onClose={() => setCheckoutOrder(null)}
        title="Complete Membership Checkout"
      >
        {checkoutOrder && (
          <div className="space-y-4">
            <p className="text-sm text-stone-600">
              Razorpay API keys are running in development sandbox mode. Confirm below to simulate verified Razorpay order completion for <strong>{checkoutOrder.planName}</strong>.
            </p>
            <div className="rounded-xl border border-cream-300 bg-cream-50 p-4 text-sm">
              <p>Order ID: <span className="font-mono text-xs">{checkoutOrder.orderId}</span></p>
              <p className="mt-1 font-semibold text-maroon-900">
                Amount: ₹{checkoutOrder.amountInr.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setCheckoutOrder(null)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSandboxConfirm} disabled={processing}>
                {processing ? 'Activating...' : 'Confirm & Activate Plan'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
