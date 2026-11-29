import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { requestPasswordReset } from '../services/authApi.js';
import { Input } from '../components/common/Input.jsx';
import { Button } from '../components/common/Button.jsx';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [devResetToken, setDevResetToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const res = await requestPasswordReset(email);
      setSubmitted(true);
      if (res.devResetToken) setDevResetToken(res.devResetToken);
      toast.success('Password reset instructions sent if the account exists.');
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-cream-50 bg-heritage-pattern py-16">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-2xl border border-gold-300/60 bg-white p-7 shadow-card sm:p-8">
          <h1 className="font-display text-3xl font-bold text-maroon-900">Forgot Password</h1>
          <p className="mt-2 text-sm text-stone-600">
            Enter your registered email address and we will send a secure password reset link.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          {submitted ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                If an account exists for <strong>{email}</strong>, a reset link valid for 15 minutes has been issued.
              </div>
              {devResetToken && (
                <div className="rounded-xl border border-gold-300 bg-gold-50 p-4 text-xs text-maroon-900">
                  <p className="font-semibold">Development Reset Link:</p>
                  <Link
                    to={`/reset-password?email=${encodeURIComponent(email)}&token=${devResetToken}`}
                    className="mt-1 inline-block font-semibold text-maroon-800 underline"
                  >
                    Proceed to Reset Password
                  </Link>
                </div>
              )}
              <Link to="/login" className="block text-center text-sm font-semibold text-maroon-800 hover:underline">
                Back to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Input
                label="Email Address"
                type="email"
                icon={Mail}
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
