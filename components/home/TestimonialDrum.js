'use client';
import React, { useState } from 'react';
import { Corner, Lane } from './journey/Stage';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { testimonials } from '@/lib/data/content';
import { usePrefersReducedMotion } from '../services/usePrefersReducedMotion';
import s from './depth.module.css';

const N = testimonials.length;
const STEP = 360 / N;
/* Distance from the drum's axis to each face, as a multiple of the face height. */
const RADIUS = N > 2 ? 0.5 / Math.tan(Math.PI / N) : 0.5;
const button =
  'w-12 h-12 grid place-items-center rounded-full border border-white/20 text-white hover:bg-white hover:text-black transition-colors cursor-pointer';

export default function TestimonialDrum() {
  const [turn, setTurn] = useState(0); // keeps counting, so the drum never spins backwards at the ends
  const calm = usePrefersReducedMotion();
  const active = ((turn % N) + N) % N;

  return (
    <div className="mt-32 grid grid-cols-1 gap-12 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-8">
      <div className="mb-10 flow-root lg:flex lg:items-end lg:justify-between lg:gap-6">
        <Corner kind="speech" />
        <h3 className="text-2xl font-semibold tracking-tight text-white sm:text-4xl">Client feedback</h3>
        <div className="mt-5 lg:mt-0 flex gap-3 shrink-0">
          <button type="button" aria-label="Previous testimonial" onClick={() => setTurn((t) => t - 1)} className={button}>
            <FaArrowLeft size={14} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Next testimonial" onClick={() => setTurn((t) => t + 1)} className={button}>
            <FaArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className={s.drum}>
        <div className="h-full [transform-style:preserve-3d]" style={{ transform: `translateZ(calc(var(--face) * ${-RADIUS}))` }}>
          <motion.div
            className="relative h-full [transform-style:preserve-3d]"
            initial={false}
            animate={{ rotateX: turn * STEP }}
            transition={calm ? { duration: 0 } : { type: 'spring', stiffness: 70, damping: 16 }}
          >
            {testimonials.map((t, i) => (
              <figure
                key={t.name}
                aria-hidden={i !== active}
                className={s.face}
                style={{ transform: `rotateX(${-i * STEP}deg) translateZ(calc(var(--face) * ${RADIUS}))` }}
              >
                <blockquote className="max-w-4xl text-base sm:text-xl leading-relaxed text-zinc-100">
                  &ldquo;{t.feedback}&rdquo;
                </blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="font-semibold text-[#e0b988]">{t.name}</span>
                  <span className="text-zinc-400"> — {t.title}</span>
                </figcaption>
              </figure>
            ))}
          </motion.div>
        </div>
      </div>
      </div>
      <Lane kind="speech" />
    </div>
  );
}
