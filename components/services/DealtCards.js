'use client';
import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { FaBug, FaDatabase, FaFileAlt, FaHtml5, FaLaptopCode, FaPenNib } from 'react-icons/fa';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';
import s from './services.module.css';

const extras = [
  { icon: FaLaptopCode, title: 'Website Design', desc: 'Responsive, visually appealing websites tailored to your brand.' },
  { icon: FaHtml5, title: 'HTML & CSS', desc: 'Clean, semantic HTML5 and advanced CSS3 for robust layouts.' },
  { icon: FaPenNib, title: 'Logo Designing', desc: 'Unique, memorable logos to elevate your brand identity.' },
  { icon: FaBug, title: 'Bug Fixing', desc: 'Quick and efficient bug fixes for smooth user experience.' },
  { icon: FaFileAlt, title: 'Content Writing', desc: 'Engaging, SEO-friendly content for your website or blog.' },
  { icon: FaDatabase, title: 'Data Annotation', desc: 'Accurate data labeling for machine learning and AI projects.' },
];

const onMove = (e) => {
  if (e.pointerType === 'touch') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--ry', `${(x - 0.5) * 16}deg`);
  el.style.setProperty('--rx', `${(0.5 - y) * 16}deg`);
  el.style.setProperty('--gx', `${x * 100}%`);
  el.style.setProperty('--gy', `${y * 100}%`);
};
const onLeave = (e) => {
  e.currentTarget.style.setProperty('--ry', '0deg');
  e.currentTarget.style.setProperty('--rx', '0deg');
};

/** Smaller services: one pile that deals itself out into a grid on scroll. */
export default function DealtCards() {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'start 25%'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  // 1 = piled in the middle, 0 = in place. The CSS turns it into a position.
  const pile = useTransform(smooth, (v) => Math.max(0, 1 - v));

  return (
    <motion.ul ref={ref} className={s.dealt} style={{ '--k': pile }} data-reduced={reduced}>
      {extras.map(({ icon: Icon, title, desc }, i) => (
        <li
          key={title}
          style={{ '--dx': 0.5 - (i % 2), '--dy': 1 - Math.floor(i / 2), '--r': `${(i - 2.5) * 7}deg`, zIndex: 6 - i }}
        >
          <div className={s.mini} onPointerMove={onMove} onPointerLeave={onLeave}>
            <Icon className={s.miniIcon} aria-hidden="true" />
            <h4>{title}</h4>
            <p>{desc}</p>
          </div>
        </li>
      ))}
    </motion.ul>
  );
}
