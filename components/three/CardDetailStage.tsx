'use client';
import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import type { GalleryTile } from '@/lib/data/gallery';
import { techIcons, type TechIcon } from '@/lib/data/techIcons';

/* Chip label -> brand icon, so a card only ever shows icons for its own stack. */
const ICON_BY_NAME: Record<string, TechIcon> = Object.fromEntries(
  techIcons.map((ic) => [ic.name.toLowerCase(), ic]),
);
const ICON_ALIASES: Record<string, string> = {
  'react.js': 'react',
  node: 'node.js',
  gcp: 'google cloud',
  tailwindcss: 'tailwind css',
  'react three fiber': 'three.js',
};

function findIcon(label: string): TechIcon | undefined {
  const key = label.toLowerCase();
  return ICON_BY_NAME[ICON_ALIASES[key] ?? key];
}

export function TechGlyph({ label, className }: { label: string; className: string }) {
  const ic = findIcon(label);
  if (!ic) return null;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${ic.viewBox} ${ic.viewBox}`}
      className={`shrink-0 ${className}`}
      fill={ic.color}
    >
      <path d={ic.path} />
    </svg>
  );
}

const RING_RADIUS = 136; // upper bound; narrow stages shrink it
const RING_WIDTH_RATIO = 0.33;
const RING_TILT = 0.44; // how far the back of the ring rises above the front
const IDLE_SPEED = 0.00028; // radians per ms

/** Glass tiles orbiting in 3D. Drag to spin; tiles always face the viewer. */
function OrbitRing({ items, accent }: { items: string[]; accent: string }) {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const radius = useRef(RING_RADIUS);
  const tileRefs = useRef<(HTMLLIElement | null)[]>([]);
  const spin = useRef({ angle: 0, velocity: IDLE_SPEED, dragging: false, lastX: 0, lastT: 0 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      radius.current = Math.min(RING_RADIUS, entry.contentRect.width * RING_WIDTH_RATIO);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const step = (Math.PI * 2) / items.length;
    let raf = 0;
    let prev = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(now - prev, 48);
      prev = now;
      const s = spin.current;
      const r = radius.current;
      if (!s.dragging) {
        const idle = reduced ? 0 : IDLE_SPEED;
        s.velocity += (idle - s.velocity) * Math.min(1, dt * 0.003);
        s.angle += s.velocity * dt;
      }
      tileRefs.current.forEach((el, i) => {
        if (!el) return;
        const a = s.angle + i * step;
        const sin = Math.sin(a);
        const depth = Math.cos(a); // 1 = front, -1 = back
        el.style.transform = `translate(-50%, -50%) translate3d(${sin * r}px, ${
          depth * r * RING_TILT
        }px, ${depth * r}px) rotateY(${sin * 32}deg)`;
        el.style.opacity = String(0.42 + ((depth + 1) / 2) * 0.58);
        el.style.zIndex = String(Math.round((depth + 1) * 50));
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [items.length, reduced]);

  return (
    <div
      ref={stageRef}
      className="absolute inset-x-0 -top-4 bottom-0 touch-pan-y cursor-grab select-none active:cursor-grabbing"
      style={{ perspective: 760 }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        Object.assign(spin.current, {
          dragging: true,
          lastX: e.clientX,
          lastT: e.timeStamp,
          velocity: 0,
        });
      }}
      onPointerMove={(e) => {
        const s = spin.current;
        if (!s.dragging) return;
        const delta = (e.clientX - s.lastX) / radius.current;
        s.angle += delta;
        s.velocity = delta / Math.max(e.timeStamp - s.lastT, 8);
        s.lastX = e.clientX;
        s.lastT = e.timeStamp;
      }}
      onPointerUp={() => (spin.current.dragging = false)}
      onPointerCancel={() => (spin.current.dragging = false)}
    >
      {/* Orbit track */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border"
        style={{
          width: `min(${RING_RADIUS * 2}px, ${RING_WIDTH_RATIO * 200}%)`,
          aspectRatio: 1 / RING_TILT,
          borderColor: `${accent}40`,
          background: `radial-gradient(closest-side, ${accent}1f, transparent)`,
        }}
      />
      <ul className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
        {items.map((label, i) => {
          const hasIcon = Boolean(findIcon(label));
          return (
            <li
              key={label}
              ref={(el) => {
                tileRefs.current[i] = el;
              }}
              style={{ opacity: 0 }}
              className="absolute left-1/2 top-1/2 flex h-[76px] w-[92px] flex-col items-center justify-center gap-2 rounded-2xl border border-white/20 bg-gradient-to-b from-[#2b2d37] to-[#15161d] px-2 text-center shadow-[0_14px_28px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.16)] will-change-transform"
            >
              {hasIcon && <TechGlyph label={label} className="h-6 w-6" />}
              <span className="line-clamp-3 text-[11px] font-medium leading-tight text-zinc-100">
                {label}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Image on a stack of glass plates that leans toward the pointer. */
function TiltMedia({ tile }: { tile: GalleryTile }) {
  const reduced = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 160, damping: 20 });
  const sy = useSpring(py, { stiffness: 160, damping: 20 });
  const rotateY = useTransform(sx, [0, 1], [-11, 11]);
  const rotateX = useTransform(sy, [0, 1], [8, -8]);
  const gx = useTransform(sx, [0, 1], [0, 100]);
  const gy = useTransform(sy, [0, 1], [0, 100]);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.2), transparent 55%)`;
  const isCertificate = tile.section === 'certificates';

  return (
    <div
      className="absolute inset-0 px-7 pb-6 pt-10"
      style={{ perspective: 900 }}
      onPointerMove={(e) => {
        if (reduced || e.pointerType === 'touch') return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
    >
      <motion.div
        className="relative h-full w-full"
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      >
        {[-64, -32].map((z) => (
          <div
            key={z}
            aria-hidden="true"
            className="absolute inset-0 rounded-xl border border-white/25 bg-[#23252f]"
            style={{ transform: `translate3d(0, ${z / 2.6}px, ${z}px)` }}
          />
        ))}
        <div
          className={`absolute inset-0 overflow-hidden rounded-xl border border-white/20 shadow-[0_24px_48px_rgba(0,0,0,0.55)] ${
            isCertificate ? 'bg-white' : 'bg-zinc-950'
          }`}
        >
          <Image
            src={tile.detailImage || tile.texture || ''}
            alt={tile.title}
            fill
            sizes="(max-width: 1024px) 100vw, 480px"
            className={isCertificate ? 'object-contain p-2' : 'object-cover object-top'}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: glare }}
          />
        </div>
      </motion.div>
    </div>
  );
}

export default function CardDetailStage({ tile }: { tile: GalleryTile }) {
  const hasImage = Boolean(tile.detailImage || tile.texture);

  return (
    <div
      className="relative h-60 shrink-0 overflow-hidden rounded-2xl border border-white/10 lg:h-auto lg:min-h-[220px] lg:flex-1"
      style={{
        background: `radial-gradient(120% 90% at 50% 0%, ${tile.accent}24, transparent 65%), #101118`,
      }}
    >
      {tile.video ? (
        <video
          controls
          autoPlay
          muted
          playsInline
          poster={tile.detailImage || tile.texture}
          className="absolute inset-0 h-full w-full bg-black object-contain"
        >
          <source src={tile.video} type="video/mp4" />
        </video>
      ) : hasImage ? (
        <TiltMedia tile={tile} />
      ) : (
        <OrbitRing items={tile.chips} accent={tile.accent} />
      )}
    </div>
  );
}
