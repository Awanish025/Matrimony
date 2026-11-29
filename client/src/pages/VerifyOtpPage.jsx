import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, Mail, Smartphone, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { sendOtpCode, verifyOtpCode } from '../services/authApi.js';
import { setAuthUser } from '../store/slices/authSlice.js';
import { Input } from '../components/common/Input.jsx';
import { Button } from '../components/common/Button.jsx';

export function VerifyOtpPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);

  const [devPreview, setDevPreview] = useState(location.state?.devOtpPreview || null);
  const [emailOtp, setEmailOtp] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [busyChannel, setBusyChannel] = useState('');
  const [error, setError] = useState('');

  const handleSend = async (channel) => {
    setError('');
    setBusyChannel(`send-${channel}`);
    try {
      const res = await sendOtpCode(channel);
      toast.success(res.message);
      if (res.devOtpPreview) {
        setDevPreview((prev) => ({
          ...(prev || {}),
          ...(channel === 'email'
            ? { emailOtp: res.devOtpPreview }
            : { mobileOtp: res.devOtpPreview }),
        }));
      }
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setBusyChannel('');
    }
  };

  const handleVerify = async (e, channel) => {
    e.preventDefault();
    setError('');
    const otp = channel === 'email' ? emailOtp : mobileOtp;
    setBusyChannel(`verify-${channel}`);
    try {
      const data = await verifyOtpCode(channel, otp);
      dispatch(setAuthUser(data.user));
      toast.success(`${channel === 'email' ? 'Email' : 'Mobile'} verified successfully!`);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setBusyChannel('');
    }
  };

  return (
    <section className="bg-cream-50 bg-heritage-pattern py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4">
        <div className="rounded-2xl border border-gold-300/60 bg-white p-7 shadow-card sm:p-9">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
            Account Security & Trust
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900">
            Verify Your Email & Mobile Number
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Verified members earn higher trust across Patel families. Enter the 6-digit codes sent to your contacts.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          {devPreview && (devPreview.emailOtp || devPreview.mobileOtp) && (
            <div className="mt-5 rounded-xl border border-gold-300 bg-gold-50 p-4 text-xs text-maroon-900">
              <strong>Development OTP Preview:</strong>{' '}
              {devPreview.emailOtp && <span className="mr-4">Email OTP: {devPreview.emailOtp}</span>}
              {devPreview.mobileOtp && (
                <span>
                  Mobile OTP: <strong>{devPreview.mobileOtp}</strong> (SMS gateway is in dev console mode)
                </span>
              )}
            </div>
          )}

          <div className="mt-6 space-y-6">
            <div className="rounded-xl border border-cream-300 bg-cream-50/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-maroon-900">
                  <Mail className="h-4 w-4 text-gold-700" />
                  Email Verification ({user?.email})
                </div>
                {user?.isEmailVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified
                  </span>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSend('email')}
                    disabled={busyChannel === 'send-email'}
                  >
                    Resend Email OTP
                  </Button>
                )}
              </div>

              {!user?.isEmailVerified && (
                <form onSubmit={(e) => handleVerify(e, 'email')} className="mt-4 flex gap-3">
                  <Input
                    placeholder="Enter 6-digit email OTP"
                    value={emailOtp}
                    onChange={(e) => setEmailOtp(e.target.value)}
                    maxLength={6}
                    required
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={busyChannel === 'verify-email'}
                  >
                    Verify
                  </Button>
                </form>
              )}
            </div>

            <div className="rounded-xl border border-cream-300 bg-cream-50/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-maroon-900">
                  <Smartphone className="h-4 w-4 text-gold-700" />
                  Mobile Verification ({user?.mobile})
                </div>
                {user?.isMobileVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified
                  </span>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSend('mobile')}
                    disabled={busyChannel === 'send-mobile'}
                  >
                    Resend SMS OTP
                  </Button>
                )}
              </div>

              {!user?.isMobileVerified && (
                <form onSubmit={(e) => handleVerify(e, 'mobile')} className="mt-4 flex gap-3">
                  <Input
                    placeholder="Enter 6-digit mobile OTP"
                    value={mobileOtp}
                    onChange={(e) => setMobileOtp(e.target.value)}
                    maxLength={6}
                    required
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={busyChannel === 'verify-mobile'}
                  >
                    Verify
                  </Button>
                </form>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 pt-6">
            <Button variant="ghost" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
            <Button variant="primary" size="lg" onClick={() => navigate('/profile/wizard')}>
              Complete 6-Step Matrimonial Profile
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
