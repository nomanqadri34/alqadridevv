'use client';
import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { FaCheck } from 'react-icons/fa';
import { experiences } from '@/lib/data/experience';
import { usePrefersReducedMotion } from '../services/usePrefersReducedMotion';
import depth from './depth.module.css';

function JobCard({ job }) {
  const ref = useRef(null);
  const calm = usePrefersReducedMotion();
  // Each card swings up from lying flat as it scrolls into view, and back down again.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 1', 'start 0.62'] });
  const p = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });
  const rotateX = useTransform(p, [0, 1], [calm ? 0 : -38, 0]);
  const y = useTransform(p, [0, 1], [calm ? 24 : 70, 0]);
  const opacity = useTransform(p, [0, 0.7], [0.15, 1]);
  const current = /present/i.test(job.duration);

  return (
    <li ref={ref} className="relative pl-8 sm:pl-10 [perspective:1100px]">
      <span
        aria-hidden="true"
        className={`absolute left-0 top-7 w-[15px] h-[15px] rounded-full border-2 border-[#d8b48a] ${
          current ? 'bg-[#d8b48a] shadow-[0_0_18px_rgba(216,180,138,.8)]' : 'bg-[#08080c]'
        }`}
      />
      <motion.article
        style={{ rotateX, y, opacity, transformOrigin: '50% 100%' }}
        className={`${depth.jobSlab} p-5 sm:p-7`}
      >
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div>
            <h4 className="text-lg sm:text-xl font-semibold text-white">{job.title}</h4>
            <p className="text-sm font-medium text-[#d8b48a] mt-0.5">{job.company}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs text-zinc-300">{job.duration.replace(/ - /g, ' – ')}</p>
            <p className="text-xs text-zinc-400 mt-1">
              {job.type} · {job.location}
            </p>
          </div>
        </div>
        <ul className="mt-5 space-y-2 list-disc pl-4 marker:text-zinc-600">
          {job.responsibilities.map((r) => (
            <li key={r} className="text-sm text-zinc-300 leading-relaxed">
              {r}
            </li>
          ))}
        </ul>
        {job.achievements.length > 0 && <ul aria-label="Achievements" className="mt-5 pt-4 border-t border-white/10 grid sm:grid-cols-2 gap-3">
          {job.achievements.map((a) => (
            <li key={a} className="flex gap-2.5 text-sm text-white leading-snug">
              <FaCheck aria-hidden="true" className="mt-1 shrink-0 text-[10px] text-[#d8b48a]" />
              {a}
            </li>
          ))}
        </ul>}
      </motion.article>
    </li>
  );
}

export default function ExperienceTimeline() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.7'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });

  return (
    <ol ref={ref} className="relative space-y-5">
      <li aria-hidden="true" className="absolute left-[7px] top-8 bottom-4 w-px bg-white/10">
        <motion.span style={{ scaleY }} className="block w-full h-full origin-top bg-[#d8b48a]" />
      </li>
      {experiences.map((job) => (
        <JobCard key={job.company} job={job} />
      ))}
    </ol>
  );
}
