'use client';
import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';
import { services } from '@/lib/data/content';
import ServiceArt from './ServiceArt';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';
import s from './services.module.css';

/* Height of the sticky site header the stage pins under (matches the CSS). */
const HEADER = 76;
const COUNT = services.length;
/* First slice of the scroll gathers the fanned hand into a stack. */
const GATHER = 0.1;

const clamp = (v) => Math.min(1, Math.max(0, v));
const smoothstep = (t) => t * t * (3 - 2 * t);

/** Scroll progress -> deck position. Each card rests before the next one leaves. */
function deckPosition(p) {
  const raw = clamp((p - GATHER) / (1 - GATHER)) * (COUNT - 0.45);
  const card = Math.min(COUNT - 1, Math.floor(raw));
  if (card === COUNT - 1) return card;
  return card + smoothstep(clamp((raw - card - 0.4) / 0.6));
}

function pose(i, p, reduced) {
  const d = i - deckPosition(p);
  const fan = 1 - smoothstep(clamp(p / GATHER));
  if (d >= 0) {
    return {
      x: fan * (i * 4.2 - 2),
      y: -d * 5.5 * (1 - fan) + fan * i * 1.2,
      z: -d * 62,
      rx: 0,
      ry: 0,
      rz: fan * (i * 4.6 - 5),
      o: clamp(5.5 - d),
    };
  }
  // Leaving: thrown forward and out to the right, clear of the copy.
  const k = -d;
  return {
    x: k * 92,
    y: -k * 14,
    z: reduced ? 0 : Math.sin(Math.min(k, 1) * Math.PI) * 220,
    rx: 0,
    ry: reduced ? 0 : k * 48,
    rz: reduced ? 0 : k * 18,
    o: clamp((1 - k) * 2.2),
  };
}

function DeckCard({ service, index, progress, active, reduced }) {
  const at = (key) => (p) => pose(index, p, reduced)[key];
  const x = useTransform(progress, at('x'));
  const y = useTransform(progress, at('y'));
  const z = useTransform(progress, at('z'));
  const ry = useTransform(progress, at('ry'));
  const rz = useTransform(progress, at('rz'));
  const opacity = useTransform(progress, at('o'));
  const visibility = useTransform(opacity, (o) => (o <= 0.01 ? 'hidden' : 'visible'));
  const transform = useMotionTemplate`translate3d(${x}%, ${y}%, ${z}px) rotateY(${ry}deg) rotateZ(${rz}deg)`;

  return (
    <motion.article
      className={s.card}
      data-tone={service.id}
      data-active={active}
      inert={!active}
      style={{ transform, opacity, visibility, zIndex: COUNT - index }}
    >
      <div className={s.cardText}>
        <h3>{service.title}</h3>
        <p>{service.detail}</p>
        <ul>
          {service.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
        <Link href="/#contact" className={s.cardLink}>
          Discuss this service <FaArrowRight size={11} aria-hidden="true" />
        </Link>
      </div>
      <ServiceArt id={service.id} />
    </motion.article>
  );
}

/**
 * Pinned opening of the Services section: a hand of cards that gathers into a 3D
 * deck, then deals one service at a time as the visitor scrolls.
 */
export default function ServiceDeck() {
  const trackRef = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: [`start ${HEADER}px`, 'end end'],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 150, damping: 28, mass: 0.5 });
  useMotionValueEvent(scrollYProgress, 'change', (p) => setActive(Math.round(deckPosition(p))));

  // The whole deck leans gently toward the pointer.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 90, damping: 18 };
  const tiltY = useSpring(useTransform(px, [-0.5, 0.5], [-22, -6]), spring);
  const tiltX = useSpring(useTransform(py, [-0.5, 0.5], [14, 4]), spring);

  const goTo = (i) => {
    const track = trackRef.current;
    const top = track.getBoundingClientRect().top + window.scrollY - HEADER;
    const travel = track.offsetHeight - (window.innerHeight - HEADER);
    const p = GATHER + ((i + 0.2) / (COUNT - 0.45)) * (1 - GATHER);
    window.scrollTo({ top: top + travel * p, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section ref={trackRef} className={s.track} aria-label="Core services">
      <div
        className={s.stage}
        onPointerMove={(e) => {
          if (reduced || e.pointerType === 'touch') return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width - 0.5);
          py.set((e.clientY - r.top) / r.height - 0.5);
        }}
      >
        <div className={s.scene}>
          <div className={s.intro}>
            <h2>My Services</h2>
            <p>
              From web and app development to SEO and content writing, I offer a full suite of digital
              solutions to grow your business and bring your ideas to life.
            </p>
            <ol className={s.index}>
              {services.map((x, i) => (
                <li key={x.id}>
                  <button type="button" onClick={() => goTo(i)} aria-current={active === i}>
                    {x.title}
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className={s.deckArea}>
            <div className={s.deal}>
              <motion.div className={s.deck} style={{ rotateX: tiltX, rotateY: tiltY }}>
                {services.map((x, i) => (
                  <DeckCard
                    key={x.id}
                    service={x}
                    index={i}
                    progress={progress}
                    active={active === i}
                    reduced={reduced}
                  />
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
