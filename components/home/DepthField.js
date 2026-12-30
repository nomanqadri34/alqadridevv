'use client';
import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../services/usePrefersReducedMotion';

const DUST = Array.from({ length: 220 }, (_, i) => [
  ((i * 0.6180339) % 1) * 2 - 1,
  ((i * 0.7548776) % 1) * 2 - 1,
  (i * 0.5698402) % 1,
  i % 4 === 0,
]);

/** Gold dust the visitor flies through while scrolling. Draws only when the page moves, so it costs nothing at rest. */
export default function DepthField() {
  const ref = useRef(null);
  const calm = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    const draw = () => {
      raf = 0;
      const box = canvas.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const { width: w, height: h } = canvas;
      const travel = window.scrollY * (calm ? 0.00008 : 0.00028);
      ctx.clearRect(0, 0, w, h);
      for (const [x, y, z0, gold] of DUST) {
        const z = 1 - ((z0 + travel) % 1); // 1 = far, 0 = at the viewer
        const k = 0.42 / (z + 0.12);
        const px = w / 2 + x * w * k;
        const py = h / 2 + y * h * k;
        if (px < 0 || px > w || py < 0 || py > h) continue;
        const size = Math.min(4, 0.9 * k + 0.8);
        ctx.globalAlpha = Math.min(1, (1 - z) * 1.6) * Math.min(1, z * 5) * 0.85;
        ctx.fillStyle = gold ? '#e0b988' : '#ffffff';
        ctx.fillRect(px, py, size, size);
      }
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const resize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      queue();
    };
    resize();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', resize);
    };
  }, [calm]);

  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
      <canvas ref={ref} className="sticky top-0 block w-full h-screen" />
    </div>
  );
}
