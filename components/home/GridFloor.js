'use client';
import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import s from './depth.module.css';

/** Perspective floor that runs toward the viewer as the page scrolls. */
export default function GridFloor() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const run = useTransform(scrollYProgress, [0, 1], ['0px', '480px']);
  return (
    <div ref={ref} aria-hidden="true" className={s.ground}>
      <motion.div className={s.grid} style={{ '--run': run }} />
    </div>
  );
}
