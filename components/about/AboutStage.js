'use client';
import React, { useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { FaArrowLeft, FaArrowRight, FaDownload } from 'react-icons/fa';
import { getProject } from '@/lib/data/projects';
import StudioVideo from './StudioVideo';
import s from './about.module.css';

const CASES = ['hamaal-porter-app', 'pj-bite', 'love-and-parampara'].map((slug) => {
  const p = getProject(slug);
  const name = p.title.split(/ — | Films/)[0];
  return {
    slug,
    name,
    rows: [p.client === name ? 'Client project' : p.client, p.tech.slice(0, 2).join(' + '), p.platforms ? p.platforms.join(' / ') : 'Web'],
    description: p.description,
    image: p.image,
    alt: p.imageAlt,
  };
});

/* Height of the sticky site header the stage pins under (matches about.module.css). */
const HEADER = 76;

/* Scroll timeline, 0..1 over the pinned track: play the video, dive, then cases. */
const VIDEO_END = 0.28;
const DIVE_END = 0.48;
const CASE_SPAN = (1 - DIVE_END) / CASES.length;
const caseAt = (p) =>
  p < DIVE_END - 0.03
    ? -1
    : Math.min(CASES.length - 1, Math.max(0, Math.floor((p - DIVE_END) / CASE_SPAN)));

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const subscribeReduced = (notify) => {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener('change', notify);
  return () => mq.removeEventListener('change', notify);
};
/** Hydration-safe: renders as "no preference" on the server, then updates. */
const usePrefersReducedMotion = () =>
  useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );

const EASE = [0.2, 0.8, 0.2, 1];
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const BADGE_ROWS = [
  ['Name', 'M. Noman Qadri'],
  ['Focus', 'Full Stack, AI/ML'],
  ['Based in', 'New Delhi'],
  ['Studying', 'MCA'],
];

function Laptop({ dive, active, reduced }) {
  // Starts lid-out over the laptop in the video, then spins round to face us.
  // Reduced motion keeps the hand-over but as a plain fade in place.
  const opacity = useTransform(dive, [0, 0.03, reduced ? 1 : 0.12], [0, 0, 1]);
  const scale = useTransform(dive, [0, 1], [reduced ? 1 : 0.44, 1]);
  const x = useTransform(dive, (d) => `calc(var(--from-x) * ${reduced ? 0 : 1 - d})`);
  const y = useTransform(dive, (d) => `calc(var(--from-y) * ${reduced ? 0 : 1 - d})`);
  const rotateX = useTransform(dive, [0, 0.5, 1], reduced ? [0, 0, 0] : [4, -14, 0]);
  const rotateY = useTransform(dive, [0, 0.12, 0.8, 1], reduced ? [0, 0, 0, 0] : [196, 190, 8, 0]);
  const rotateZ = useTransform(dive, [0, 1], [reduced ? 0 : -5, 0]);
  const shown = Math.max(active, 0);

  return (
    <motion.div className={s.laptopScene} style={{ opacity }}>
    <motion.div className={s.laptop} style={{ x, y, scale, rotateX, rotateY, rotateZ }}>
      <div className={s.lidBack} aria-hidden="true" />
      <div className={s.lid}>
        <div className={s.screen}>
          {CASES.map((c, i) => (
            <motion.div
              key={c.slug}
              className="absolute inset-0"
              initial={false}
              animate={{ opacity: i === shown ? 1 : 0, scale: i === shown ? 1 : 1.06 }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <Image
                src={c.image}
                alt={i === shown ? c.alt : ''}
                fill
                sizes="(max-width: 820px) 90vw, 60vw"
                className="object-cover object-top"
              />
            </motion.div>
          ))}
          <motion.div
            key={shown}
            aria-hidden="true"
            className="absolute inset-0 bg-white"
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />
          <div className={s.sheen} />
        </div>
      </div>
      <div className={s.base} aria-hidden="true">
        <div className={s.keys} />
        <div className={s.trackpad} />
      </div>
    </motion.div>
    </motion.div>
  );
}

function CasePanel({ active, goTo }) {
  const open = active >= 0;
  const c = CASES[Math.max(active, 0)];
  return (
    <div className={s.caseUi} inert={!open} data-open={open}>
      <motion.div
        key={`t-${c.slug}-${open}`}
        className={s.ticket}
        initial={{ opacity: 0, y: -60, rotate: -6 }}
        animate={open ? { opacity: 1, y: [-60, 6, 0], rotate: [-6, 1.2, 0] } : { opacity: 0 }}
        transition={{ duration: 0.75, ease: EASE, times: [0, 0.7, 1] }}
      >
        <h2>{c.name}</h2>
        <ul>
          {c.rows.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </motion.div>

      <motion.div
        key={`d-${c.slug}-${open}`}
        className={s.caseText}
        initial={{ opacity: 0, y: 14 }}
        animate={open ? { opacity: 1, y: 0 } : { opacity: 0 }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.08 }}
      >
        <p>{c.description}</p>
        <Link href={`/projects/${c.slug}`} className={s.tag}>
          view case study
        </Link>
      </motion.div>

      <button type="button" className={`${s.navCase} ${s.prev}`} onClick={() => goTo(active - 1)}>
        <span className={s.circle}>
          <FaArrowLeft aria-hidden="true" />
        </span>
        {active <= 0 ? 'back to top' : 'previous project'}
      </button>
      <button type="button" className={`${s.navCase} ${s.next}`} onClick={() => goTo(active + 1)}>
        <span className={s.circle}>
          <FaArrowRight aria-hidden="true" />
        </span>
        {active >= CASES.length - 1 ? 'read my story' : 'next project'}
      </button>
    </div>
  );
}

/**
 * Pinned opening of the About page: a studio portrait in front of a giant
 * wordmark. Scrolling dives into the laptop, then steps through client work.
 * Uses native scrolling throughout, so the page below is always reachable.
 */
export default function AboutStage({ cvFile }) {
  const trackRef = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(-1);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: [`start ${HEADER}px`, 'end end'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.6 });

  useMotionValueEvent(scrollYProgress, 'change', (p) => setActive(caseAt(p)));

  const span = (from, to) => (p) => {
    return Math.min(1, Math.max(0, (p - from) / (to - from)));
  };
  const videoProgress = useTransform(smooth, span(0, VIDEO_END));
  const heroOut = useTransform(smooth, span(0.19, 0.3));
  const manOut = useTransform(smooth, span(VIDEO_END, 0.42));
  const dive = useTransform(smooth, (p) => ease(span(0.25, DIVE_END - 0.02)(p)));

  const fade = useTransform(heroOut, [0, 1], [1, 0]);
  // The name drifts up while the video plays, then parts left and right.
  const wordY = useTransform(videoProgress, [0, 1], [0, -18]);
  const wordLeft = useTransform(heroOut, [0, 1], [0, reduced ? 0 : -420]);
  const wordRight = useTransform(heroOut, [0, 1], [0, reduced ? 0 : 420]);
  const scriptX = useTransform(heroOut, [0, 1], [0, reduced ? 0 : -160]);
  const hintOpacity = useTransform(videoProgress, [0, 0.15], [1, 0]);
  const badgeY = useTransform(heroOut, [0, 1], ['0%', reduced ? '0%' : '-115%']);
  const badgeRotate = useTransform(heroOut, [0, 1], [0, reduced ? 0 : -6]);
  const manOpacity = useTransform(manOut, [0, 0.2, 0.8], [1, 1, 0]);
  const manScale = useTransform(manOut, [0, 1], [1, reduced ? 1 : 1.2]);
  const heroVisibility = useTransform(heroOut, (v) => (v >= 1 ? 'hidden' : 'visible'));

  const goTo = (i) => {
    const track = trackRef.current;
    const top = track.getBoundingClientRect().top + window.scrollY - HEADER;
    const travel = track.offsetHeight - (window.innerHeight - HEADER);
    let y = top;
    if (i >= CASES.length) y = top + track.offsetHeight;
    else if (i >= 0) y = top + travel * (DIVE_END + CASE_SPAN * (i + 0.45));
    window.scrollTo({ top: i < 0 ? 0 : y, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section ref={trackRef} className={s.track} aria-label="Introduction and selected client work">
      <div className={s.stage}>
        <div className={s.scene}>
          <h1 className="sr-only">About Mohd Noman Qadri, full stack developer</h1>

          <motion.div
            className={s.badge}
            style={{ y: badgeY, rotate: badgeRotate, opacity: fade }}
          >
            <div className={s.badgeDrop}>
              <div className={s.badgeSway}>
                <div className={s.strap} aria-hidden="true" />
                <div className={s.clip} aria-hidden="true" />
                <div className={s.sleeve}>
                  <div className={s.card}>
                    <div className={s.cardHead}>
                      <strong>
                        Developer
                        <br />
                        card
                      </strong>
                      <span>2026</span>
                    </div>
                    <div className={s.photo}>
                      <Image
                        src="/assets/noman-portrait-original.jpg"
                        alt=""
                        fill
                        sizes="320px"
                        className="object-cover object-[50%_12%]"
                      />
                    </div>
                    <dl>
                      {BADGE_ROWS.map(([k, v]) => (
                        <div key={k}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div className={s.wordmark} style={{ opacity: fade, y: wordY }} aria-hidden="true">
            <svg viewBox="0 0 1440 226" preserveAspectRatio="none" className={s.rise}>
              <defs>
                <linearGradient id="about-wm" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#ffffff" />
                  <stop offset=".5" stopColor="#ece7e0" stopOpacity=".9" />
                  <stop offset="1" stopColor="#d8b48a" stopOpacity=".45" />
                </linearGradient>
              </defs>
              <motion.g style={{ x: wordLeft }}>
                <text x="10" y="208" textLength="622" lengthAdjust="spacingAndGlyphs">NOMAN</text>
              </motion.g>
              <motion.g style={{ x: wordRight }}>
                <text x="808" y="208" textLength="622" lengthAdjust="spacingAndGlyphs">QADRI</text>
              </motion.g>
            </svg>
          </motion.div>

          <motion.div className={s.man} style={{ opacity: manOpacity, scale: manScale, x: '-50%' }}>
            <StudioVideo progress={videoProgress} />
          </motion.div>

          <motion.div className={s.scriptWrap} style={{ opacity: fade, x: scriptX }} aria-hidden="true">
            <span className={s.script}>full stack developer</span>
          </motion.div>

          <Laptop dive={dive} active={active} reduced={reduced} />

          <motion.div className={s.intro} style={{ opacity: fade, visibility: heroVisibility }}>
            <p>
              Passionate developer, creative thinker, and lifelong learner committed to building
              exceptional digital experiences.
            </p>
            <div className={s.tags}>
              <a href={cvFile} download="Mohd-Noman-Qadri-Resume.pdf" className={s.tag}>
                <FaDownload size={12} aria-hidden="true" /> download CV
              </a>
              <Link href="/contact" className={s.tag}>
                contact me
              </Link>
            </div>
          </motion.div>

          <motion.p className={s.hint} style={{ opacity: hintOpacity }} aria-hidden="true">
            scroll to move me
          </motion.p>

          <CasePanel active={active} goTo={goTo} />
        </div>
      </div>
    </section>
  );
}
