'use client';
import React, { useState } from 'react';
import { FaEnvelope, FaGithub, FaInstagram, FaLinkedin, FaMapMarkerAlt, FaPaperPlane, FaPhone, FaTwitter, FaWhatsapp } from 'react-icons/fa';
import { site } from '@/lib/site';
import GridFloor from './home/GridFloor';
import Slab from './home/Slab';
import depth from './home/depth.module.css';
import LetterEnvelope from './contact/LetterEnvelope';
import s from './contact/contact.module.css';

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' };
const field =
  'mt-2 w-full px-4 py-3 rounded-xl bg-black/70 border border-white/20 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#e0b988]';

const ways = [
  { icon: FaWhatsapp, title: 'WhatsApp', value: 'Chat for a faster reply', href: site.whatsapp, external: true },
  { icon: FaEnvelope, title: 'Email', value: site.email, href: `mailto:${site.email}` },
  { icon: FaPhone, title: 'Phone', value: site.phoneDisplay, href: `tel:${site.phone}` },
  { icon: FaMapMarkerAlt, title: 'Location', value: 'New Delhi, Delhi NCR, India', href: 'https://www.google.com/maps/search/?api=1&query=New+Delhi+India', external: true },
];
const socials = [
  ['GitHub', FaGithub, site.socials.github],
  ['LinkedIn', FaLinkedin, site.socials.linkedin],
  ['Twitter', FaTwitter, site.socials.twitter],
  ['Instagram', FaInstagram, site.socials.instagram],
];
const newTab = { target: '_blank', rel: 'noopener noreferrer' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [phase, setPhase] = useState('idle'); // idle | sending | sent
  const [error, setError] = useState('');
  const bind = (name) => ({ name, value: form[name], onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })) });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setPhase('sending');
    try {
      // The pause lets the envelope finish closing even when the server answers at once.
      const [res] = await Promise.all([
        fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }),
        new Promise((done) => setTimeout(done, 900)),
      ]);
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Your message could not be sent. Please try again.');
      setPhase('sent');
      setForm(EMPTY);
    } catch (err) {
      setError(err instanceof TypeError ? 'Could not reach the server. Check your connection and try again.' : err.message);
      setPhase('idle');
    }
  };

  return (
    <div className={s.page}>
      <section aria-label="Send a message" className="relative border-b border-white/[0.07]">
        <GridFloor />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pt-10 pb-28 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
          <div>
            <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Let&apos;s Work Together</h1>
            <p className="mt-5 max-w-md leading-relaxed text-zinc-400">
              Have a project in mind? I&apos;d love to hear about it. Let&apos;s collaborate and bring your ideas to life.
            </p>
            <div className="mt-6 pl-1">
              <LetterEnvelope form={form} phase={phase} />
            </div>
          </div>

          <div className={depth.formStage}>
            <div className={depth.slab}>
              {phase === 'sent' ? (
                <div role="status" className="grid min-h-[400px] place-content-center gap-4 text-center">
                  <FaPaperPlane size={34} className="mx-auto text-[#e0b988]" aria-hidden="true" />
                  <h2 className="text-3xl font-semibold tracking-tight">Message sent</h2>
                  <p className="text-zinc-400">I&apos;ll get back to you within 24 hours.</p>
                  <button type="button" onClick={() => setPhase('idle')} className="mx-auto mt-3 rounded-full border border-white/25 px-6 py-3 text-sm font-semibold hover:bg-white hover:text-black transition-colors cursor-pointer">
                    Write another
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-5">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight">Send a Message</h2>
                    <p className="mt-1.5 text-sm text-zinc-400">I&apos;ll get back to you within 24 hours</p>
                  </div>
                  <input {...bind('website')} type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="block text-sm text-zinc-300">Your name<input {...bind('name')} type="text" autoComplete="name" required minLength={2} maxLength={100} className={field} /></label>
                    <label className="block text-sm text-zinc-300">Your email<input {...bind('email')} type="email" autoComplete="email" required className={field} /></label>
                  </div>
                  <label className="block text-sm text-zinc-300">Subject (optional)<input {...bind('subject')} type="text" maxLength={150} className={field} /></label>
                  <label className="block text-sm text-zinc-300">Your message<textarea {...bind('message')} rows={4} required minLength={10} maxLength={4000} placeholder="Tell me about your project" className={field} /></label>
                  {error && <p role="alert" className="text-sm text-[#ff9d8a]">{error}</p>}
                  <button type="submit" disabled={phase === 'sending'} className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black hover:bg-[#e0b988] disabled:opacity-60 transition-colors cursor-pointer">
                    <FaPaperPlane size={12} aria-hidden="true" /> {phase === 'sending' ? 'Sending…' : 'Send message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Other ways to reach me" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <h2 className="mb-12 text-3xl font-semibold tracking-tight sm:text-4xl">Prefer a quick chat?</h2>
        <ul className={s.ways}>
          {ways.map(({ icon: Icon, title, value, href, external }) => (
            <li key={title}>
              <Slab>
                <a href={href} {...(external ? newTab : {})}>
                  <Icon size={28} aria-hidden="true" className={`${depth.liftHigh} text-[#e0b988]`} />
                  <span className={`${depth.lift} mt-9 block text-lg font-semibold`}>{title}</span>
                  <span className="mt-1 block text-sm text-zinc-400 break-words">{value}</span>
                </a>
              </Slab>
            </li>
          ))}
        </ul>
        <div className="mt-20 flex flex-wrap items-center gap-x-10 gap-y-5 border-t border-white/12 pt-8">
          <h2 className="text-lg font-semibold">Connect with me</h2>
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {socials.map(([label, Icon, href]) => (
              <li key={label}>
                <a href={href} {...newTab} className="inline-flex items-center gap-2.5 py-2 text-zinc-300 hover:text-[#e0b988] transition-colors">
                  <Icon size={18} aria-hidden="true" /> {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
