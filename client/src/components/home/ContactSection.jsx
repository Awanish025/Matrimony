import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Send, PhoneCall, Mail, ShieldCheck } from 'lucide-react';
import { submitContactInquiry } from '../../services/publicApi.js';
import { BRAND } from '../../data/constants.js';
import { SectionHeading } from '../common/SectionHeading.jsx';
import { Input } from '../common/Input.jsx';
import { Button } from '../common/Button.jsx';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

export function ContactSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submittedNote, setSubmittedNote] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedNote('');
    try {
      const res = await submitContactInquiry(form);
      toast.success(res.message);
      setSubmittedNote(res.message);
      setForm(INITIAL_FORM);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <SectionHeading
              align="left"
              eyebrow="Family Assistance"
              title="We’re Here to Guide Your Journey"
              subtitle="Questions about profile creation, verification, or family matchmaking? Reach out to our Ahmedabad-based community support desk."
            />

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5 rounded-2xl border border-cream-300 bg-cream-50 p-4">
                <PhoneCall className="mt-0.5 h-5 w-5 text-maroon-800" />
                <div>
                  <p className="text-sm font-semibold text-maroon-900">Member Helpline</p>
                  <p className="text-sm text-stone-600">{BRAND.supportPhone} (Mon–Sat, 10 AM – 7 PM IST)</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5 rounded-2xl border border-cream-300 bg-cream-50 p-4">
                <Mail className="mt-0.5 h-5 w-5 text-maroon-800" />
                <div>
                  <p className="text-sm font-semibold text-maroon-900">Email Support</p>
                  <p className="text-sm text-stone-600">{BRAND.supportEmail}</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5 rounded-2xl border border-cream-300 bg-cream-50 p-4">
                <ShieldCheck className="mt-0.5 h-5 w-5 text-maroon-800" />
                <div>
                  <p className="text-sm font-semibold text-maroon-900">100% Confidential Inquiries</p>
                  <p className="text-sm text-stone-600">
                    Your contact details are used solely to respond to your inquiry.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-cream-300 bg-cream-50/70 p-6 shadow-card sm:p-8 lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  name="fullName"
                  placeholder="e.g. Rajeshbhai Patel"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                />
                <Input
                  label="Email Address"
                  name="email"
                  type="email"
                  placeholder="rajesh.patel@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Mobile Number (Optional)"
                  name="phone"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={handleChange}
                />
                <Input
                  label="Subject"
                  name="subject"
                  placeholder="Profile verification / Membership query"
                  value={form.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  placeholder="Share how our team can assist you or your family..."
                  value={form.message}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50/70 p-3.5 text-sm text-stone-800 placeholder:text-stone-400 transition focus:border-maroon-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
                />
              </div>

              {submittedNote && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
                  {submittedNote}
                </div>
              )}

              <Button type="submit" variant="primary" size="lg" isLoading={submitting}>
                <Send className="h-4 w-4" />
                Send Message
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
