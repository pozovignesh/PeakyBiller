import './ContactPage.scss';
import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ContactPage: React.FC = () => {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    mobile: '',
    email: '',
    comment: '',
  });
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = `${form.firstName} ${form.lastName}`.trim();
    const cleanEmail = form.email.trim();
    const cleanPhone = form.mobile.trim();

    if (!fullName) {
      setStatus('error');
      setMessage('Enter your first and last name.');
      return;
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      setStatus('error');
      setMessage('Enter a valid email address.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 8) {
      setStatus('error');
      setMessage('Enter a valid mobile number.');
      return;
    }

    setStatus('success');
    setMessage('Thanks. Your enquiry has been sent to our team.');
    setForm({ firstName: '', lastName: '', mobile: '', email: '', comment: '' });
  };

  const inputClass =
    'rounded-[10px] border border-ink/15 bg-paper px-3 py-2.5 text-[1rem] text-ink outline-none transition placeholder:text-ink/30 focus:border-ink/40';

  return (
    <div className="pb-contact-page min-h-screen bg-paper text-ink">
      <Navbar />
      <main id="main" className="main-content">
        <section className="relative overflow-hidden pb-10 pt-32 sm:pb-14 sm:pt-36">
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-rust/15 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full bg-rust/10 blur-3xl" />
          <div className="shell relative grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <div className="contact-copy">
              <h1 className="max-w-md text-[2.1rem] leading-[1.08] text-ink sm:text-[2.8rem]">
                Talk to the PeakyBiller team
              </h1>
              <p className="mt-4 max-w-md text-[1rem] leading-relaxed text-ink/60">
                Send an enquiry and we will get back to you the same day.
              </p>
            </div>

            <form
              className="contact-form grid gap-4 rounded-[16px] border border-ink/10 bg-paper p-6 shadow-sm sm:p-8"
              onSubmit={onSubmit}
              noValidate
            >
              <div className="contact-form-head">
                <p className="font-display text-[1.35rem] leading-tight text-ink">Send an enquiry</p>
                <p className="mt-1 text-[0.9rem] text-ink/55">
                  Fill this in &mdash; we will call or mail you back.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="text-[0.85rem] font-medium text-ink/70">First name</span>
                  <input
                    type="text"
                    name="firstName"
                    autoComplete="given-name"
                    value={form.firstName}
                    onChange={onChange}
                    required
                    className={inputClass}
                  />
                </label>
                <label className="grid gap-1.5">
                  <span className="text-[0.85rem] font-medium text-ink/70">Last name</span>
                  <input
                    type="text"
                    name="lastName"
                    autoComplete="family-name"
                    value={form.lastName}
                    onChange={onChange}
                    required
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="grid gap-1.5">
                <span className="text-[0.85rem] font-medium text-ink/70">Mobile number</span>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  name="mobile"
                  value={form.mobile}
                  onChange={onChange}
                  required
                  className={inputClass}
                />
              </label>

              <label className="grid gap-1.5">
                <span className="text-[0.85rem] font-medium text-ink/70">Email</span>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  name="email"
                  value={form.email}
                  onChange={onChange}
                  required
                  className={inputClass}
                />
              </label>

              <label className="grid gap-1.5">
                <span className="text-[0.85rem] font-medium text-ink/70">
                  Comment <span className="text-ink/40">(optional)</span>
                </span>
                <textarea
                  name="comment"
                  value={form.comment}
                  onChange={onChange}
                  rows={4}
                  placeholder="Tell us about your shop, counters, and what you need."
                  className={inputClass}
                />
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <button type="submit" className="btn btn--primary cursor-pointer !px-5">
                  Send enquiry
                </button>
              </div>

              {message ? (
                <p
                  className={`text-[0.95rem] ${
                    status === 'success' ? 'text-rust' : 'text-red-500'
                  }`}
                  role="status"
                >
                  {message}
                </p>
              ) : null}
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
