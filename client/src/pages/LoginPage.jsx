import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { loginUser } from '../store/slices/authSlice.js';
import { Input } from '../components/common/Input.jsx';
import { Button } from '../components/common/Button.jsx';

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const loading = useSelector((state) => state.auth.loading);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const redirectTo = location.state?.from || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const result = await dispatch(loginUser({ email, password })).unwrap();
      toast.success(`Welcome back, ${result.user.fullName}!`);
      if (result.user.role === 'admin' && redirectTo === '/dashboard') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="bg-cream-50 bg-heritage-pattern py-14 sm:py-20">
      <div className="mx-auto max-w-md px-4">
        <div className="rounded-2xl border border-gold-300/60 bg-white p-7 shadow-card sm:p-8">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Member Sign In
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900">
              Welcome Back
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">
              Sign in to view your matches, interests, and private messages.
            </p>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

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
            <Input
              label="Password"
              type="password"
              icon={Lock}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-maroon-800 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-cream-50 px-3 py-2 text-xs text-stone-600">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            Protected with bcrypt hashing & JWT session validation
          </div>

          <p className="mt-6 text-center text-sm text-stone-600">
            New to Patel Matrimony?{' '}
            <Link to="/register" className="font-semibold text-maroon-800 hover:underline">
              Create Free Profile
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
