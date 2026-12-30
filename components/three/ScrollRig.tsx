'use client';
import React, { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { journey, useExperience } from '@/lib/store/experience';
import { WAYPOINTS } from './waypoints';

/**
 * Synchronises Lenis smooth scrolling with GSAP ScrollTrigger and maps scroll
 * progress across the 7 home-page sections (#hero -> #about -> #skills ->
 * #projects -> #research -> #services -> #contact) into `journey.t` (0..6).
 * Respects `prefers-reduced-motion` and the "Simple view" toggle.
 */
export default function ScrollRig() {
  const viewPref = useExperience((s) => s.viewPref);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;

    const tick = (time: number) => {
      lenis?.raf(time * 1000);
    };

    if (!reducedMotion && viewPref !== 'simple') {
      lenis = new Lenis({
        autoRaf: false,
        lerp: 0.09,
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const computeJourneyProgress = () => {
      const ids = WAYPOINTS.map((w) => w.id);
      const els = ids.map((id) => document.getElementById(id));
      const vh = window.innerHeight || 1;
      const scrollCenter = window.scrollY + vh * 0.42;

      const tops: number[] = [];
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        tops.push(el ? el.getBoundingClientRect().top + window.scrollY : i * vh);
      }

      if (scrollCenter <= tops[0]) {
        journey.t = 0;
        return;
      }
      const last = tops.length - 1;
      if (scrollCenter >= tops[last]) {
        journey.t = last;
        return;
      }

      for (let i = 0; i < last; i++) {
        const start = tops[i];
        const end = tops[i + 1];
        if (scrollCenter >= start && scrollCenter <= end) {
          const span = Math.max(1, end - start);
          journey.t = i + (scrollCenter - start) / span;
          return;
        }
      }
    };

    computeJourneyProgress();
    window.addEventListener('scroll', computeJourneyProgress, { passive: true });
    window.addEventListener('resize', computeJourneyProgress);

    return () => {
      window.removeEventListener('scroll', computeJourneyProgress);
      window.removeEventListener('resize', computeJourneyProgress);
      if (lenis) {
        gsap.ticker.remove(tick);
        lenis.destroy();
      }
    };
  }, [viewPref]);

  return null;
}

