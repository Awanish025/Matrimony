import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { confirmPasswordReset } from '../services/authApi.js';
import { Input } from '../components/common/Input.jsx';
import { Button } from '../components/common/Button.jsx';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const res = await confirmPasswordReset({ email, token, newPassword });
      toast.success(res.message);
      navigate('/login', { replace: true });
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
          <h1 className="font-display text-3xl font-bold text-maroon-900">Set New Password</h1>
          <p className="mt-2 text-sm text-stone-600">
            Choose a strong password with at least 8 characters including letters and numbers.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Account Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Reset Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
            <Input
              label="New Password"
              type="password"
              icon={Lock}
              placeholder="Minimum 8 chars (letters + numbers)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              required
            />
            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
              {loading ? 'Updating Password...' : 'Reset Password'}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-stone-600">
            <Link to="/login" className="font-semibold text-maroon-800 hover:underline">
              Return to Sign In
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
