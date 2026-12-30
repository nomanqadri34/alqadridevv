'use client';
import React, { useState } from 'react';
import { FaPaperPlane } from 'react-icons/fa';
import { toast } from 'react-toastify';
import depth from '../home/depth.module.css';

const SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbza_1xxJ1GrF53YTheAWru-HvOgI-31MWsRYhLd927SpyEP2lHH8io_yItjjEMzL1DW/exec';
const EMPTY = { name: '', email: '', topic: '', message: '' };
const field =
  'w-full px-4 py-3 rounded-xl bg-black/70 border border-white/20 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#e0b988]';

/** The Google Apps Script endpoint only answers through JSONP. */
const submitToSheet = (values) =>
  new Promise((resolve, reject) => {
    const callback = `jsonpCallback_${Date.now()}`;
    const script = document.createElement('script');
    const finish = (fn, value) => {
      clearTimeout(timer);
      delete window[callback];
      script.remove();
      fn(value);
    };
    const timer = setTimeout(() => finish(reject, new Error('Request timed out')), 15000);
    window[callback] = (data) =>
      data?.result === 'success' ? finish(resolve, data) : finish(reject, new Error(data?.message || 'Form submission failed'));
    script.onerror = () => finish(reject, new Error('Could not reach the server. Please try again.'));
    script.src = `${SCRIPT_URL}?${new URLSearchParams({ ...values, callback, prefix: 'jsonpCallback_' })}`;
    document.body.appendChild(script);
  });

const steps = ['Submit your topic proposal', 'We review and approve within 48 hours', 'Your article gets published and shared'];

export default function GuestPost() {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const bind = (name) => ({ id: `g-${name}`, name, value: form[name], onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })), className: field });

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitToSheet(form);
      toast.success('Guest blog request submitted successfully!');
      setForm(EMPTY);
    } catch (err) {
      toast.error(err.message || 'Something went wrong! Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-label="Guest posting" className="mt-32 grid gap-12 lg:grid-cols-2 lg:gap-20 items-center">
      <div>
        <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight">Share Your Knowledge</h2>
        <p className="mt-5 max-w-lg leading-relaxed text-zinc-400">
          Have expertise in Web Development, AI, or Tech? Become a guest author and share your insights with our growing
          community of developers.
        </p>
        <ol className="mt-9 max-w-lg divide-y divide-white/10 border-y border-white/10">
          {steps.map((step, i) => (
            <li key={step} className="flex items-center gap-5 py-4 text-zinc-200">
              <span className="w-6 text-2xl font-semibold text-[#e0b988]">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
      <form onSubmit={submit} className={depth.formStage}>
        <div className={`${depth.slab} space-y-5`}>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm text-zinc-300">Your name<input {...bind('name')} type="text" autoComplete="name" required className={`${field} mt-2`} /></label>
            <label className="block text-sm text-zinc-300">Your email<input {...bind('email')} type="email" autoComplete="email" required className={`${field} mt-2`} /></label>
          </div>
          <label className="block text-sm text-zinc-300">Proposed topic<input {...bind('topic')} type="text" required className={`${field} mt-2`} /></label>
          <label className="block text-sm text-zinc-300">Brief description of your idea<textarea {...bind('message')} rows={3} className={`${field} mt-2`} /></label>
          <button type="submit" disabled={submitting} className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black hover:bg-[#e0b988] disabled:opacity-50 transition-colors cursor-pointer">
            <FaPaperPlane size={12} aria-hidden="true" /> {submitting ? 'Submitting…' : 'Submit proposal'}
          </button>
        </div>
      </form>
    </section>
  );
}
