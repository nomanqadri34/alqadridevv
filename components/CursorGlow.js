'use client';
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Custom Magnetic Cursor + Ambient Glow (desktop pointer devices only).
 * Expands and locks onto interactive links, buttons, and `[data-magnetic]` elements.
 */
const CursorGlow = () => {
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;
    setEnabled(true);

    const onMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
      const target = e.target;
      if (target && typeof target.closest === 'function') {
        setHovered(Boolean(target.closest('a, button, input, textarea, [data-magnetic]')));
      }
    };
    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.body.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.body.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      {/* Precision Magnetic Ring */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9999] hidden md:flex items-center justify-center rounded-full border border-white/15 mix-blend-screen"
        animate={{
          x: pos.x - (hovered ? 24 : 14),
          y: pos.y - (hovered ? 24 : 14),
          width: hovered ? 48 : 28,
          height: hovered ? 48 : 28,
          opacity: visible ? 1 : 0,
          backgroundColor: hovered ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0)',
        }}
        transition={{ type: 'spring', stiffness: 460, damping: 28, mass: 0.35 }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-white" />
      </motion.div>

      {/* Soft Studio Spotlight Glow */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9998] hidden md:block"
        animate={{
          x: pos.x - 140,
          y: pos.y - 140,
          opacity: visible ? 0.85 : 0,
        }}
        transition={{ type: 'spring', stiffness: 180, damping: 26, mass: 0.6 }}
      >
        <div className="w-[280px] h-[280px] rounded-full bg-gradient-to-r from-white/10 via-zinc-300/10 to-sky-400/10 blur-3xl" />
      </motion.div>
    </>
  );
};

export default CursorGlow;
