import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { registerUser } from '../store/slices/authSlice.js';
import { Input } from '../components/common/Input.jsx';
import { Select } from '../components/common/Select.jsx';
import { Button } from '../components/common/Button.jsx';

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector((state) => state.auth.loading);
  const selectedPlan = searchParams.get('plan') || 'free';

  const [error, setError] = useState('');
  const [form, setForm] = useState({
    accountType: 'Self',
    fullName: '',
    email: '',
    mobile: '',
    gender: 'Male',
    dateOfBirth: '',
    password: '',
    isPatelCommunityConfirmed: true,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    try {
      const result = await dispatch(registerUser(form)).unwrap();
      toast.success('Account created! Verify your OTP and complete your profile.');
      navigate('/verify-account', {
        state: {
          devOtpPreview: result.devOtpPreview || null,
          selectedPlan,
        },
        replace: true,
      });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="bg-cream-50 bg-heritage-pattern py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4">
        <div className="rounded-2xl border border-gold-300/60 bg-white p-7 shadow-card sm:p-9">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              {selectedPlan !== 'free'
                ? `Selected Plan: ${selectedPlan.toUpperCase()}`
                : 'Free Registration'}
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900 sm:text-4xl">
              Create Your Matrimonial Account
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">
              Join thousands of verified Patel families across India and worldwide.
            </p>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <span>{error}</span>
              {error.toLowerCase().includes('already exists') && (
                <>
                  {' '}
                  <Link to="/login" className="font-semibold text-maroon-800 underline">
                    Sign in instead
                  </Link>
                  .
                </>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Profile Created By"
                name="accountType"
                value={form.accountType}
                onChange={handleChange}
                options={[
                  { value: 'Self', label: 'Self' },
                  { value: 'Parent', label: 'Parent' },
                  { value: 'Guardian', label: 'Guardian' },
                  { value: 'Sibling', label: 'Sibling' },
                ]}
              />
              <Select
                label="Gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
                options={[
                  { value: 'Male', label: 'Male (Groom)' },
                  { value: 'Female', label: 'Female (Bride)' },
                ]}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Candidate Full Name"
                name="fullName"
                placeholder="e.g. Aarav Patel"
                value={form.fullName}
                onChange={handleChange}
                required
              />
              <Input
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={handleChange}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Email Address"
                name="email"
                type="email"
                placeholder="name@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
              <Input
                label="Mobile Number"
                name="mobile"
                placeholder="+91 98765 43210"
                value={form.mobile}
                onChange={handleChange}
                required
              />
            </div>

            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="Minimum 8 chars, include letters & numbers"
              value={form.password}
              onChange={handleChange}
              minLength={8}
              required
            />

            <label className="flex items-start gap-2.5 rounded-xl border border-cream-300 bg-cream-50 p-3.5 text-sm text-stone-700">
              <input
                type="checkbox"
                name="isPatelCommunityConfirmed"
                checked={form.isPatelCommunityConfirmed}
                onChange={handleChange}
                required
                className="mt-1 h-4 w-4 accent-maroon-800"
              />
              <span>
                I confirm this profile belongs to the Patel community and agree to the{' '}
                <Link to="/terms" className="font-semibold text-maroon-800 underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy-policy" className="font-semibold text-maroon-800 underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account & Continue'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-stone-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-maroon-800 hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
