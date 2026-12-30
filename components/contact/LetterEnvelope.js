'use client';
import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { site } from '@/lib/site';
import { usePrefersReducedMotion } from '../services/usePrefersReducedMotion';
import s from './contact.module.css';

/**
 * A 3D envelope whose letter shows what the visitor is typing. The letter rises as the form fills up;
 * phase "sending" folds it away and closes the flap, "sent" posts the envelope off screen.
 */
export default function LetterEnvelope({ form, phase }) {
  const calm = usePrefersReducedMotion();
  const filled = [form.name, form.email, form.message].filter((v) => v.trim()).length;
  const open = phase === 'idle';
  const move = (t) => (calm ? { duration: 0 } : t);

  return (
    <div className={s.scene} aria-hidden="true">
      <motion.div
        className={s.fly}
        initial={false}
        animate={phase === 'sent' ? { x: '70%', y: '-150%', rotateZ: 24, rotateY: 50, scale: 0.35, opacity: 0 } : { x: 0, y: 0, rotateZ: 0, rotateY: 0, scale: 1, opacity: 1 }}
        transition={move({ duration: phase === 'sent' ? 1.1 : 0.6, ease: [0.6, 0, 0.3, 1] })}
      >
        <div className={s.env}>
          <div className={s.back} />
          <motion.div
            className={s.flap}
            initial={false}
            animate={{ rotateX: open ? 180 : 0, z: open ? 1 : 18 }}
            transition={move({ duration: 0.45, delay: open ? 0 : 0.35, ease: [0.4, 0, 0.2, 1] })}
          />
          <motion.div
            className={s.letter}
            style={{ z: 7 }}
            initial={false}
            animate={{ y: open ? `${-40 - filled * 8}%` : '0%' }}
            transition={move(open ? { type: 'spring', stiffness: 120, damping: 17 } : { duration: 0.38 })}
          >
            <p className={s.subject}>{form.subject.trim() || 'Project inquiry'}</p>
            <p className={`${s.text} ${form.message.trim() ? '' : s.faint}`}>{form.message.trim() || 'Your message appears here as you write it.'}</p>
            <p className={form.name.trim() ? '' : s.faint}>{form.name.trim() ? `From ${form.name.trim()}` : 'From you'}</p>
          </motion.div>
          <div className={s.pocket}>
            <p className={s.address}>
              <b>{site.name}</b>
              New Delhi, India
            </p>
            <span className={s.stamp}>
              <Image src="/assets/logo-mark.webp" alt="" width={56} height={56} />
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
