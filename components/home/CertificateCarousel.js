'use client';
import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight, FaExternalLinkAlt } from 'react-icons/fa';
import { certificates } from '@/lib/data/certificates';
import { usePrefersReducedMotion } from '../services/usePrefersReducedMotion';

const N = certificates.length;
const mod = (n) => ((n % N) + N) % N;
const round =
  'w-12 h-12 rounded-full border border-white/20 grid place-items-center text-white hover:bg-white hover:text-black transition-colors';

export default function CertificateCarousel() {
  const [index, setIndex] = useState(0);
  const calm = usePrefersReducedMotion();
  const go = (step) => setIndex((i) => mod(i + step));
  const active = certificates[index];

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Professional certifications"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
    >
      <motion.div
        onPanEnd={(_, info) => {
          if (Math.abs(info.offset.x) > 45) go(info.offset.x < 0 ? 1 : -1);
        }}
        className="relative h-[250px] sm:h-[clamp(210px,42vh,330px)] overflow-hidden [perspective:1200px] touch-pan-y select-none cursor-grab active:cursor-grabbing"
      >
        {certificates.map((c, i) => {
          let d = mod(i - index);
          if (d > N / 2) d -= N;
          const far = Math.abs(d);
          const shown = far <= 2;
          return (
            <motion.div
              key={c.img}
              aria-hidden={d !== 0}
              initial={false}
              animate={{
                x: `${d * 62}%`,
                z: -far * 170,
                rotateY: Math.max(-1, Math.min(1, d)) * -42,
                opacity: shown ? 1 - far * 0.28 : 0,
              }}
              transition={calm ? { duration: 0.25 } : { type: 'spring', stiffness: 130, damping: 21 }}
              onTap={() => d !== 0 && shown && setIndex(i)}
              style={{ zIndex: 10 - far, pointerEvents: shown ? 'auto' : 'none' }}
              className="absolute inset-0 m-auto w-[min(300px,74vw)] sm:w-auto sm:h-[92%] aspect-[4/3] rounded-xl overflow-hidden bg-[#15151b] border border-white/15 shadow-[0_30px_60px_rgba(0,0,0,.6)]"
            >
              <Image
                src={c.img}
                alt={`${c.name} certificate`}
                fill
                sizes="410px"
                draggable={false}
                className="object-contain p-2"
              />
            </motion.div>
          );
        })}
      </motion.div>

      <div className="mt-4 flex items-center justify-between gap-4 max-w-3xl mx-auto">
        <button type="button" aria-label="Previous certificate" onClick={() => go(-1)} className={`${round} shrink-0`}>
          <FaArrowLeft size={14} />
        </button>
        <div aria-live="polite" className="text-center min-h-[150px] sm:min-h-[108px]">
          <p className="text-xs text-zinc-400 tabular-nums">
            {index + 1} / {N} · {active.year}
          </p>
          <h4 className="mt-1.5 text-base sm:text-lg font-semibold text-white leading-snug text-balance">{active.name}</h4>
          <p className="mt-1 text-sm text-[#d8b48a]">{active.provider}</p>
          <p className="mt-1 text-sm text-zinc-400">{active.desc}</p>
        </div>
        <button type="button" aria-label="Next certificate" onClick={() => go(1)} className={`${round} shrink-0`}>
          <FaArrowRight size={14} />
        </button>
      </div>
      <div className="mt-4 text-center">
        <a
          href={active.img}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-white underline underline-offset-4 decoration-white/30 hover:decoration-white"
        >
          Open full certificate <FaExternalLinkAlt size={10} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
