'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useUniverse } from './store';
import { ITEMS, SECTIONS, RINGS, sectionIndexOf, localIndexOf, firstIndexOf } from './items';
import { projects } from '@/lib/data/projects';
import { site } from '@/lib/site';
import SeoContent from './SeoContent';

const glass =
  'rounded-2xl border border-white/10 bg-[#060b16]/70 backdrop-blur-xl shadow-[0_8px_40px_rgba(0,0,0,0.45)]';
const rim = 'nv-rim'; // gradient border (globals.css)
const btn =
  'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
const btnPrimary = `${btn} bg-white text-[#04070d] hover:bg-[#d8f7ff]`;
const btnGhost = `${btn} border border-white/15 bg-white/5 text-white hover:bg-white/10`;

/* ---------------- Splash overlay ---------------- */
export function Splash({ stage, loaded, onSkip }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center text-center">
      <div className={`transition-all duration-1000 ${stage >= 1 && stage < 3 ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        <p className="font-display text-[clamp(2.2rem,5vw,4.2rem)] leading-[1.05] text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.6)]">
          I&apos;m <em className="text-[#16E0FF]">Noman.</em>
          <br />
          <span className={`transition-opacity duration-1000 ${stage >= 2 ? 'opacity-100' : 'opacity-0'}`}>A software engineer.</span>
        </p>
        <p className={`mt-4 font-mono text-[11px] tracking-[0.45em] text-[#2bf5a8] transition-opacity delay-300 duration-1000 ${stage >= 2 && stage < 3 ? 'opacity-80' : 'opacity-0'}`}>
          &gt; WELCOME TO MY CODING UNIVERSE<span className="animate-pulse">_</span>
        </p>
      </div>
      <div className={`absolute bottom-10 left-1/2 w-56 -translate-x-1/2 transition-opacity duration-700 ${stage >= 3 ? 'opacity-0' : 'opacity-100'}`}>
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full bg-gradient-to-r from-[#2bf5a8] via-[#16E0FF] to-[#2775FF] transition-[width] duration-300" style={{ width: `${Math.round(loaded * 100)}%` }} />
        </div>
        <p className="mt-2 font-mono text-[11px] tracking-widest text-zinc-400" aria-live="polite">LOADING {Math.round(loaded * 100)}%</p>
      </div>
      <button type="button" onClick={onSkip} className={`${btnGhost} pointer-events-auto absolute bottom-8 right-6 text-xs`}>
        Skip intro
      </button>
    </div>
  );
}

/* ---------------- Main HUD ---------------- */
export function Hud() {
  const index = useUniverse((s) => s.index);
  const inspect = useUniverse((s) => s.inspect);
  const go = useUniverse((s) => s.go);
  const step = useUniverse((s) => s.step);
  const activate = useUniverse((s) => s.activate);
  const setInspect = useUniverse((s) => s.setInspect);
  const setQuick = useUniverse((s) => s.setQuick);
  const item = ITEMS[index];
  const sIdx = sectionIndexOf(index);
  const ring = RINGS[sIdx];
  const local = localIndexOf(index);
  const p = item.project;

  return (
    <>
      {/* top bar */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-white" aria-label={`${site.brand} home`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-mark.webp" alt="" width={28} height={34} className="h-8 w-auto" />
          <span className="hidden font-brand text-sm font-bold tracking-[0.18em] text-white sm:block">AL QADRI DEV</span>
        </Link>
        <nav aria-label="Universe sections" className={`${glass} hidden items-center gap-1 p-1 md:flex`}>
          {SECTIONS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => go(firstIndexOf(s.id))}
              aria-current={i === sIdx ? 'true' : undefined}
              className={`rounded-xl px-3.5 py-1.5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${i === sIdx ? 'bg-white text-[#070B19]' : 'text-zinc-300 hover:text-white'}`}
            >
              {s.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setQuick(true)} className={`${btnGhost} text-xs`}>Quick view</button>
          <a href={site.cv} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} text-xs`}>Resume</a>
        </div>
      </header>

      {/* mobile section picker */}
      <nav aria-label="Universe sections" className="fixed inset-x-0 top-[4.25rem] z-30 flex justify-center gap-1 overflow-x-auto px-3 md:hidden">
        {SECTIONS.map((s, i) => (
          <button key={s.id} type="button" onClick={() => go(firstIndexOf(s.id))} aria-current={i === sIdx ? 'true' : undefined}
            className={`shrink-0 rounded-full px-3 py-1 text-xs ${i === sIdx ? 'bg-white text-[#070B19]' : 'bg-white/5 text-zinc-300'}`}>
            {s.label}
          </button>
        ))}
      </nav>

      {/* active panel info */}
      {!inspect && (
        <section
          aria-live="polite"
          className={`${glass} ${rim} fixed z-30 bottom-20 left-3 right-3 p-3.5 sm:bottom-24 sm:p-5 md:bottom-auto md:left-6 md:right-auto md:top-1/2 md:w-[24rem] md:-translate-y-1/2`}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: item.accent }}>
            {ring.label} · {String(local + 1).padStart(2, '0')} / {String(ring.items.length).padStart(2, '0')}
          </p>
          <h2 className="mt-1.5 text-base font-semibold leading-snug text-white sm:mt-2 sm:text-xl">{item.title}</h2>
          {item.subtitle && <p className="mt-0.5 text-sm text-[#A9C8FF]">{item.subtitle}</p>}
          <p className="mt-2 hidden text-sm leading-relaxed text-zinc-300 sm:line-clamp-3 md:line-clamp-4">{item.description}</p>
          {item.tags?.length > 0 && (
            <ul className="mt-3 hidden flex-wrap gap-1.5 sm:flex">
              {item.tags.slice(0, 6).map((t) => (
                <li key={t} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-200">{t}</li>
              ))}
            </ul>
          )}
          <div className="mt-3 flex flex-wrap gap-2 sm:mt-4">
            <button type="button" onClick={() => activate(item)} className={btnPrimary}>
              {item.kind === 'project' ? 'View project' : item.action?.type === 'form' ? 'Open form' : item.action ? 'Open' : 'Read more'}
            </button>
            {p?.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className={btnGhost}>Live site ↗</a>}
            {p?.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className={`${btnGhost} hidden sm:inline-flex`}>GitHub ↗</a>}
          </div>
        </section>
      )}

      {/* navigator */}
      <div className="fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3">
        {!inspect ? (
          <>
            <button type="button" onClick={() => step(-1)} disabled={index === 0} aria-label="Previous panel" className={`${btnGhost} h-10 w-10 !p-0 disabled:opacity-30`}>←</button>
            <div className={`${glass} hidden px-4 py-2 text-center sm:block`}>
              <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-400">SCROLL · DRAG · ← →</p>
            </div>
            <button type="button" onClick={() => step(1)} disabled={index === ITEMS.length - 1} aria-label="Next panel" className={`${btnGhost} h-10 w-10 !p-0 disabled:opacity-30`}>→</button>
          </>
        ) : (
          <div className={`${glass} px-4 py-2 text-center`}>
            <p className="font-mono text-[11px] tracking-[0.2em] text-zinc-300">DRAG TO ORBIT · SCROLL TO ZOOM</p>
          </div>
        )}
      </div>

      {/* inspect toggle */}
      <div className="fixed bottom-6 right-4 z-30 sm:right-6">
        <button type="button" onClick={() => setInspect(!inspect)} aria-pressed={inspect} className={inspect ? btnPrimary : btnGhost}>
          {inspect ? 'Reset view' : '360° around me'}
        </button>
      </div>
    </>
  );
}

/* ---------------- Dialog shell ---------------- */
function Dialog({ label, onClose, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    ref.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#04070d]/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`${glass} ${rim} nv-pop relative max-h-[88vh] w-full overflow-y-auto rounded-b-none p-5 outline-none sm:rounded-2xl sm:p-7 ${wide ? 'sm:max-w-4xl' : 'sm:max-w-2xl'}`}
      >
        <button type="button" onClick={onClose} aria-label="Close" className={`${btnGhost} absolute right-4 top-4 h-9 w-9 !p-0`}>✕</button>
        {children}
      </div>
    </div>
  );
}

const Chips = ({ items }) => (
  <ul className="mt-3 flex flex-wrap gap-1.5">
    {items.map((t) => <li key={t} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-zinc-200">{t}</li>)}
  </ul>
);
const H = ({ children }) => <h3 className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-[#16E0FF]">{children}</h3>;
const List = ({ items }) => <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-300">{items.map((x) => <li key={x}>{x}</li>)}</ul>;

export function DetailDialog() {
  const item = useUniverse((s) => s.open);
  const close = useUniverse((s) => s.close);
  const setContact = useUniverse((s) => s.setContact);
  if (!item) return null;
  const p = item.project;
  return (
    <Dialog label={item.title} onClose={close} wide={!!p}>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: item.accent }}>{item.eyebrow}</p>
      <h2 className="mt-2 pr-10 text-2xl font-semibold leading-tight text-white sm:text-3xl">{item.title}</h2>
      {item.subtitle && <p className="mt-1 text-[#A9C8FF]">{item.subtitle}</p>}

      {p && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={encodeURI(p.image)} alt={p.imageAlt || p.title} className="mt-5 w-full rounded-xl border border-white/10 object-cover" />
          {p.client && <p className="mt-4 text-sm text-zinc-400">Client: {p.client}</p>}
          <p className="mt-3 leading-relaxed text-zinc-200">{p.description}</p>
          {p.caseStudy && (
            <>
              <H>Overview</H><p className="mt-2 text-sm leading-relaxed text-zinc-300">{p.caseStudy.overview}</p>
              <H>Challenge</H><p className="mt-2 text-sm leading-relaxed text-zinc-300">{p.caseStudy.challenge}</p>
              <H>Solution</H><List items={p.caseStudy.solution} />
              <H>Deliverables</H><List items={p.caseStudy.deliverables} />
            </>
          )}
          {p.platforms && (<><H>Platforms</H><Chips items={p.platforms} /></>)}
          <H>Technology</H><Chips items={p.tech} />
          <div className="mt-6 flex flex-wrap gap-2">
            {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className={btnPrimary}>Visit website ↗</a>}
            {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className={btnGhost}>GitHub ↗</a>}
            <Link href={`/projects/${p.slug}`} className={btnGhost}>Project page</Link>
          </div>
        </>
      )}

      {item.kind === 'skill' && (
        <>
          <H>Technologies</H><Chips items={item.tags} />
          <H>Used in</H>
          <ul className="mt-2 space-y-1 text-sm">
            {projects.filter((pr) => pr.tech.some((t) => item.tags.some((s) => t.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(t.toLowerCase())))).slice(0, 8).map((pr) => (
              <li key={pr.slug}><Link href={`/projects/${pr.slug}`} className="text-sky-300 hover:underline">{pr.title}</Link></li>
            ))}
          </ul>
        </>
      )}

      {item.experience && (
        <>
          <p className="mt-3 text-sm text-zinc-400">{item.experience.duration} · {item.experience.type} · {item.experience.location}</p>
          <H>Responsibilities</H><List items={item.experience.responsibilities} />
          <H>Achievements</H><List items={item.experience.achievements} />
          <div className="mt-6"><Link href="/#experience" className={btnGhost}>Full experience page</Link></div>
        </>
      )}

      {item.kind === 'about' && (
        <>
          <div className="mt-5 flex flex-col gap-5 sm:flex-row">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/noman-profile-cutout.webp" alt={site.name} className="h-40 w-40 shrink-0 rounded-full border border-white/15 bg-[radial-gradient(circle_at_50%_35%,#3b4a7a_0%,#0b1230_70%)] object-cover object-top" />
            <div className="text-sm leading-relaxed text-zinc-300">
              <p>I&apos;m {site.name}, a software engineer in {site.location.city}. I currently work as a Full Stack Developer at Alanxa AI, and I&apos;m completing my MCA at Jamia Hamdard University.</p>
              <p className="mt-3">I build full-stack web platforms (React, Next.js, Node.js), Flutter mobile apps such as Hamaal, and AI tooling — including my IJSAT-published research on ML + RAG for GitHub issue classification.</p>
            </div>
          </div>
          <H>Roles</H><Chips items={[...site.jobTitles]} />
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={site.cv} target="_blank" rel="noopener noreferrer" className={btnPrimary}>Resume ↗</a>
            <button type="button" onClick={() => setContact(true)} className={btnGhost}>Contact me</button>
            <Link href="/about" className={btnGhost}>About page</Link>
          </div>
        </>
      )}

      {item.education && (
        <ul className="mt-5 space-y-3">
          {item.education.map((e) => (
            <li key={e.degree} className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <p className="font-semibold text-white">{e.degree}</p>
              <p className="text-sm text-zinc-400">{e.institute} · {e.year} · {e.grade}</p>
            </li>
          ))}
        </ul>
      )}

      {item.research && (
        <>
          <p className="mt-3 text-sm text-zinc-400">{item.research.journal} · Vol. {item.research.volume}, Issue {item.research.issue} · {item.research.period}</p>
          <p className="mt-1 text-sm text-zinc-400">By {item.research.author}</p>
          <H>Abstract</H><p className="mt-2 text-sm leading-relaxed text-zinc-300">{item.research.abstract}</p>
          <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {item.research.highlights.map((h) => (
              <li key={h.label} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-center">
                <p className="text-xl font-bold text-white">{h.value}</p><p className="text-[11px] text-zinc-400">{h.label}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={item.research.doiUrl} target="_blank" rel="noopener noreferrer" className={btnPrimary}>DOI {item.research.doi} ↗</a>
            <a href={item.research.url} target="_blank" rel="noopener noreferrer" className={btnGhost}>Paper on IJSAT ↗</a>
            <Link href="/#research" className={btnGhost}>Research details</Link>
          </div>
        </>
      )}
    </Dialog>
  );
}

/* ---------------- Contact form (posts to the existing /api/contact) ---------------- */
export function ContactDialog() {
  const open = useUniverse((s) => s.contactOpen);
  const setContact = useUniverse((s) => s.setContact);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', website: '' });
  const [status, setStatus] = useState({ state: 'idle', msg: '' });
  if (!open) return null;
  const upd = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setStatus({ state: 'error', msg: 'Please enter your name.' });
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setStatus({ state: 'error', msg: 'Please enter a valid email address.' });
    if (form.message.trim().length < 10) return setStatus({ state: 'error', msg: 'Message must be at least 10 characters.' });
    setStatus({ state: 'sending', msg: 'Sending…' });
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'Could not send your message.');
      setStatus({ state: 'sent', msg: 'Message sent — I will get back to you shortly.' });
      setForm({ name: '', email: '', subject: '', message: '', website: '' });
    } catch (err) {
      setStatus({ state: 'error', msg: `${err.message} You can also email ${site.email}.` });
    }
  };
  const field = 'mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#16E0FF]/60 focus:outline-none focus:ring-2 focus:ring-[#16E0FF]/30';
  return (
    <Dialog label="Contact form" onClose={() => setContact(false)}>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF3DB8]">Contact portal</p>
      <h2 className="mt-2 text-2xl font-semibold text-white">Let&apos;s build something</h2>
      <form onSubmit={submit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-zinc-300">Name<input required value={form.name} onChange={upd('name')} className={field} autoComplete="name" /></label>
        <label className="text-sm text-zinc-300">Email<input required type="email" value={form.email} onChange={upd('email')} className={field} autoComplete="email" /></label>
        <label className="text-sm text-zinc-300 sm:col-span-2">Subject<input value={form.subject} onChange={upd('subject')} className={field} /></label>
        <label className="text-sm text-zinc-300 sm:col-span-2">Message<textarea required rows={5} value={form.message} onChange={upd('message')} className={field} /></label>
        <input type="text" name="website" value={form.website} onChange={upd('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={status.state === 'sending'} className={`${btnPrimary} disabled:opacity-60`}>{status.state === 'sending' ? 'Sending…' : 'Send message'}</button>
          <a href={`mailto:${site.email}`} className="text-sm text-sky-300 hover:underline">{site.email}</a>
        </div>
        <p role="status" aria-live="polite" className={`text-sm sm:col-span-2 ${status.state === 'error' ? 'text-[#FF8FA3]' : status.state === 'sent' ? 'text-[#7CF5C8]' : 'text-zinc-400'}`}>{status.msg}</p>
      </form>
    </Dialog>
  );
}

export function QuickView() {
  const open = useUniverse((s) => s.quickOpen);
  const setQuick = useUniverse((s) => s.setQuick);
  if (!open) return null;
  return (
    <Dialog label="Quick view of the portfolio" onClose={() => setQuick(false)} wide>
      <SeoContent visible headingLevel={2} />
    </Dialog>
  );
}
