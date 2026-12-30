'use client';
import React, { useLayoutEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  FaPaperPlane,
  FaWhatsapp,
  FaGraduationCap,
  FaBriefcase,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import WelcomeSplash3D from './three/WelcomeSplash3D';
import PanoramicGallery3D from './three/PanoramicGallery3D';
import ExperienceTimeline from './home/ExperienceTimeline';
import SkillLevels from './home/SkillLevels';
import CertificateCarousel from './home/CertificateCarousel';
import ResearchSection from './home/ResearchSection';
import DepthField from './home/DepthField';
import GridFloor from './home/GridFloor';
import Slab from './home/Slab';
import depth from './home/depth.module.css';
import ServicesSection from './home/ServicesSection';
import { Corner, Lane, Stage } from './home/journey/Stage';
import { skillGroups } from '@/lib/data/content';
import { techIcons } from '@/lib/data/techIcons';
import { useExperience } from '@/lib/store/experience';

const JourneyCanvas = dynamic(() => import('./home/journey/JourneyCanvas'), { ssr: false });

const metrics = [
  { value: '17+', label: 'Shipped Products' },
  { value: '10', label: 'Verified Certificates' },
  { value: '9.88', label: 'IJSAT Impact Factor' },
  { value: '2+ yrs', label: 'Production Experience' },
];

const degrees = [
  {
    degree: 'MCA — Master of Computer Applications',
    school: 'Jamia Hamdard University, New Delhi',
    period: '2025 – 2027',
    grade: 'Pursuing',
  },
  {
    degree: 'B.Sc (Mathematics & Computer Science)',
    school: 'Integral University, Lucknow',
    period: '2021 – 2024',
    grade: 'CGPA 8.0 / 10',
  },
  {
    degree: '12th Grade (PCM)',
    school: 'N.S Children Academy, Gorakhpur',
    period: '2021',
    grade: 'First Division',
  },
  {
    degree: 'High School',
    school: 'Stepping Stone Inter College, Gorakhpur',
    period: '2019',
    grade: 'Distinction',
  },
];

const skillIconIdsByGroup = {
  'Frontend & 3D': ['react', 'nextjs', 'typescript', 'threejs', 'tailwind'],
  Backend: ['node', 'mongodb', 'redis', 'typescript'],
  Mobile: ['flutter', 'node', 'typescript', 'redis'],
  'AI / ML & Agents': ['python', 'tensorflow', 'react', 'mongodb'],
  'DevOps & Cloud': ['docker', 'aws', 'gcp'],
  Growth: ['nextjs', 'react', 'gcp'],
};

const iconLookup = Object.fromEntries(techIcons.map((ic) => [ic.id, ic]));

export default function HomePage() {
  const splashOpen = useExperience((s) => s.splashOpen);
  const setSplashOpen = useExperience((s) => s.setSplashOpen);
  // Links such as /#experience should land on that section, not behind the welcome screen.
  useLayoutEffect(() => {
    const { hash } = window.location;
    if (!hash) return undefined;
    setSplashOpen(false);
    // The 3D gallery above settles after mount, so line the section up again unless the visitor has moved.
    const settle = () =>
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' });
    const timers = [250, 1000].map((ms) => setTimeout(settle, ms));
    const cancel = () => timers.forEach(clearTimeout);
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    events.forEach((e) => window.addEventListener(e, cancel, { once: true, passive: true }));
    return () => {
      cancel();
      events.forEach((e) => window.removeEventListener(e, cancel));
    };
  }, [setSplashOpen]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleWhatsApp = () => {
    const message = encodeURIComponent(
      "Hello Mohd Noman! I'd like to discuss a project with you.",
    );
    window.open(`https://wa.me/+916392525639?text=${message}`, '_blank');
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Failed to send');
      toast.success('Message sent! I will respond shortly.');
      setFormData({ name: '', email: '', subject: '', message: '', website: '' });
    } catch (err) {
      toast.error(err.message || 'Could not send message. Please try WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative isolate w-full bg-[#030304] text-zinc-100">
      {/* One 3D object that travels behind the sections and changes form at each data-stage spot. */}
      <JourneyCanvas />

      {/* =====================================================================
          1. SEPARATE FULL-SCREEN WELCOME SPLASH (No Navbar, 10s Big-Circle Portal)
         ===================================================================== */}
      <WelcomeSplash3D open={splashOpen} onClose={() => setSplashOpen(false)} />

      {/* =====================================================================
          2. 360° TRANSPARENT GLASSMORPHISM CARD STUDIO + MOVABLE AVATAR
             Filters: All · Projects · Skills · Certificates · Achievements · Services
         ===================================================================== */}
      <PanoramicGallery3D onReplayIntro={() => setSplashOpen(true)} />

      {/* =====================================================================
          3. ACHIEVEMENTS: EXPERIENCE, DEGREES & TECHNICAL SKILLS (with Icons)
         ===================================================================== */}
      <div className="relative">
      <DepthField />
      {/* Where the first dust falls from, before it forms the briefcase beside the jobs. */}
      <Stage kind="rain" size={260} className="absolute inset-x-0 -top-44 h-24" />
      <section
        id="about"
        aria-label="Experience, Degrees and Skills"
        className="relative py-24 px-4 sm:px-6 lg:px-8 border-b border-white/[0.06] overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left Intro & KPI Metrics */}
            <div className="lg:col-span-4 lg:self-stretch flex flex-col">
              <div data-unfold className="space-y-6">
              <Corner kind="briefcase" />
              <span className="text-[11px] uppercase tracking-[0.24em] text-zinc-500 font-medium">
                Achievements &amp; Background
              </span>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-tight">
                Experience, degrees &amp;{' '}
                <span className="font-serif italic font-normal text-[#d8b48a]">
                  engineering stack.
                </span>
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Based in New Delhi, India, I build full-stack Next.js &amp; MERN web applications,
                cross-platform Flutter mobile ecosystems, interactive Three.js spaces, and
                Dockerised Node.js / TypeScript / Redis / Python ML backends.
              </p>

              <div className={`${depth.metrics} pt-1`}>
                {metrics.map((m) => (
                  <Slab key={m.label}>
                    <div className={`${depth.lift} text-2xl font-semibold text-[#e0b988]`}>{m.value}</div>
                    <div className="text-xs text-zinc-300 mt-1">{m.label}</div>
                  </Slab>
                ))}
              </div>

              <div className="flex flex-wrap gap-5 pt-2 text-xs font-medium">
                <Link href="/about" className="text-white hover:underline underline-offset-4">
                  Full Biography &rarr;
                </Link>
                <Link
                  href="#certificates"
                  className="text-zinc-400 hover:text-white underline-offset-4 hover:underline"
                >
                  All 10 Certificates &rarr;
                </Link>
              </div>
              </div>
              {/* Free column beside the jobs and degrees: the object rides along here. */}
              <Stage kind="briefcase" size={270} className="hidden lg:block flex-1 my-10" />
              <Stage kind="cap" size={270} className="hidden lg:block h-[440px]" />
            </div>

            {/* Right: Work Experience + Degrees Glass Cards */}
            <div className="lg:col-span-8 space-y-12">
              <div id="experience" className="scroll-mt-28">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-zinc-400 mb-4">
                  <FaBriefcase className="text-[#d8b48a]" /> Work Experience
                </h3>
                <ExperienceTimeline />
              </div>

              <div id="education" className="scroll-mt-28">
                <div className="flex items-end justify-between gap-3 mb-4">
                  <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-zinc-400">
                    <FaGraduationCap className="text-[#d8b48a]" /> Degrees &amp; Education
                  </h3>
                  <Corner kind="cap" />
                </div>
                <div className={depth.stairs}>
                  {degrees.map((d, i) => (
                    <Slab key={d.degree} style={{ '--i': i }}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 className={`${depth.lift} text-base font-semibold text-white`}>{d.degree}</h4>
                          <p className="text-sm text-zinc-400 mt-1">{d.school}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-medium text-[#e0b988]">{d.period}</p>
                          <p className="text-xs text-zinc-300 mt-1">{d.grade}</p>
                        </div>
                      </div>
                    </Slab>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Skills Section with Real Brand Vector Icons inside Glass Cards */}
          <div id="skills" className="pt-4 lg:pt-12 scroll-mt-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 min-w-0">
            <div className="mb-6 flow-root" data-unfold>
              <Corner kind="chip" />
              <span className="text-[11px] uppercase tracking-[0.24em] text-zinc-500 font-medium">
                Technical Skills
              </span>
              <h3 className="mt-1.5 text-2xl sm:text-3xl font-semibold text-white">
                Core technologies &amp;{' '}
                <span className="font-serif italic font-normal text-[#d8b48a]">tools.</span>
              </h3>
            </div>
            <div className={depth.wall}>
              {skillGroups.map((g) => {
                const iconIds = skillIconIdsByGroup[g.title] || [];
                return (
                  <Slab key={g.title}>
                    <div className={`${depth.liftHigh} flex items-center gap-2.5 mb-5`}>
                      {iconIds.map((id) => {
                        const ic = iconLookup[id];
                        if (!ic) return null;
                        return (
                          <span
                            key={id}
                            title={ic.name}
                            className="w-11 h-11 rounded-xl bg-[#0d0d10] border border-white/20 shadow-[0_10px_18px_rgba(0,0,0,.7)] grid place-items-center"
                          >
                            <svg
                              viewBox={`0 0 ${ic.viewBox} ${ic.viewBox}`}
                              className="w-5 h-5"
                              fill={ic.color === '#000000' ? '#ffffff' : ic.color}
                              aria-label={ic.name}
                            >
                              <path d={ic.path} />
                            </svg>
                          </span>
                        );
                      })}
                    </div>
                    <h4 className={`${depth.lift} text-lg font-medium text-white mb-3`}>{g.title}</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {g.items.map((item) => (
                        <span
                          key={item}
                          className="px-2.5 py-1 rounded-md bg-black/60 border border-white/10 text-xs text-zinc-300"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </Slab>
                );
              })}
            </div>
            </div>
            <Lane kind="chip" />
            </div>
            <SkillLevels />
          </div>

          <div id="certificates" className="grid grid-cols-1 lg:grid-cols-12 gap-12 scroll-mt-24">
            <div className="lg:col-span-8 min-w-0">
              <div className="mb-6 flow-root">
                <Corner kind="medal" />
                <h3 className="text-2xl sm:text-3xl font-semibold text-white">
                  Professional{' '}
                  <span className="font-serif italic font-normal text-[#d8b48a]">certifications.</span>
                </h3>
              </div>
              <CertificateCarousel />
            </div>
            <Lane kind="medal" />
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. PUBLISHED RESEARCH PAPER (IJSAT11585 · Impact Factor 9.88)
         ===================================================================== */}
      <ResearchSection />
      </div>

      {/* =====================================================================
          5. CAPABILITIES & CLIENT TESTIMONIALS
         ===================================================================== */}
      <ServicesSection />

      {/* =====================================================================
          6. CONTACT SECTION (Real /api/contact Form)
         ===================================================================== */}
      <section id="contact" aria-label="Contact" className="relative overflow-clip pt-24 pb-40 px-4 sm:px-6 lg:px-8">
        <GridFloor />
        <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 flex flex-col">
          <div className="space-y-5" data-unfold>
            <Corner kind="envelope" />
            <span className="text-[11px] uppercase tracking-[0.24em] text-zinc-500 font-medium">
              Contact
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              Let&apos;s build something{' '}
              <span className="font-serif italic font-normal text-[#d8b48a]">remarkable.</span>
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Available for full-stack Next.js/MERN builds, Flutter mobile apps, interactive 3D
              sites, AI/RAG systems, and technical SEO engagements.
            </p>
            <div className="space-y-2 pt-2 text-sm text-zinc-400">
              <p>
                <span className="text-zinc-500">Email:</span>{' '}
                <a href="mailto:nomanqadri@alqadridev.in" className="text-zinc-200 hover:text-white">
                  nomanqadri@alqadridev.in
                </a>
              </p>
              <p>
                <span className="text-zinc-500">Phone:</span>{' '}
                <a href="tel:+916392525639" className="text-zinc-200 hover:text-white">
                  +91 6392525639
                </a>
              </p>
              <p>
                <span className="text-zinc-500">Location:</span> New Delhi, India
              </p>
            </div>
            <button
              type="button"
              onClick={handleWhatsApp}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.04] border border-white/15 hover:border-white/35 text-zinc-200 hover:text-white text-xs font-medium transition-colors cursor-pointer"
            >
              <FaWhatsapp size={15} /> Message on WhatsApp
            </button>
          </div>
          <Lane kind="envelope" size={300} className="flex-1 mt-6" />
          </div>

          <form
            onSubmit={handleContactSubmit}
            noValidate
            className={`${depth.formStage} lg:col-span-7 lg:sticky lg:top-24 lg:self-start`}
          >
            <div className={`${depth.slab} space-y-4`}>
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={formData.website}
              onChange={(e) => setFormData((s) => ({ ...s, website: e.target.value }))}
              className="hidden"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-name" className="block text-xs text-zinc-400 mb-1.5">
                  Name *
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((s) => ({ ...s, name: e.target.value }))}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/20 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/35"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="block text-xs text-zinc-400 mb-1.5">
                  Email *
                </label>
                <input
                  id="c-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData((s) => ({ ...s, email: e.target.value }))}
                  placeholder="you@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/20 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/35"
                />
              </div>
            </div>
            <div>
              <label htmlFor="c-subject" className="block text-xs text-zinc-400 mb-1.5">
                Project Type
              </label>
              <input
                id="c-subject"
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData((s) => ({ ...s, subject: e.target.value }))}
                placeholder="Web App / Flutter App / 3D Website / AI Agent"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/20 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/35"
              />
            </div>
            <div>
              <label htmlFor="c-message" className="block text-xs text-zinc-400 mb-1.5">
                Message *
              </label>
              <textarea
                id="c-message"
                rows={4}
                required
                value={formData.message}
                onChange={(e) => setFormData((s) => ({ ...s, message: e.target.value }))}
                placeholder="Share your goals, scope, and timeline..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-white/20 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white/35"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-zinc-200 disabled:opacity-50 text-black text-xs font-semibold transition-colors cursor-pointer"
            >
              <FaPaperPlane size={12} />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
