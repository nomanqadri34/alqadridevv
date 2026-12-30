'use client';
import React, { useEffect, useRef } from 'react';
import { EARTH_LAND, EARTH_POINTS } from '@/lib/data/earthDots';
import { skillIcons } from './skillIcons';

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const DELHI = { lat: 28.6, lon: 77.2 };
const LIFT = 1.2; // how far the icons float above the surface

const fromLatLon = (lat, lon) => [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
const wrap = (a) => a - TAU * Math.round(a / TAU);

function landPoints() {
  const mask = atob(EARTH_LAND);
  const out = [];
  for (let i = 0; i < EARTH_POINTS; i++) {
    if (mask.charCodeAt(i >> 3) & (1 << (i & 7))) out.push(fromLatLon(Math.asin(1 - (2 * (i + 0.5)) / EARTH_POINTS), i * GOLDEN));
  }
  return out;
}

/** Spreads skills evenly over the globe, giving each category its own neighbouring stretch of longitude. */
export function placeSkills(skills) {
  const spots = skills
    .map((_, i) => ({ lat: Math.asin((1 - (2 * (i + 0.5)) / skills.length) * 0.86), lon: wrap(i * GOLDEN) }))
    .sort((a, b) => a.lon - b.lon);
  return skills.map((s, i) => ({ ...s, ...spots[i], pos: fromLatLon(spots[i].lat, spots[i].lon) }));
}

const STARS = Array.from({ length: 110 }, (_, i) => [(i * 0.6180339) % 1, (i * 0.7548776) % 1, 0.4 + ((i * 0.5698402) % 1) * 1.1]);
const RINGS = [
  { r: 1.42, tilt: 1.22, roll: 0.32, speed: 0.35, color: '216,180,138' },
  { r: 1.55, tilt: 1.32, roll: -0.42, speed: -0.24, color: '147,197,253' },
];

export default function SkillGlobe({ placed, category, selected, playing, onSelect }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const iconRefs = useRef([]);
  const view = useRef({ yaw: -DELHI.lon * (Math.PI / 180), pitch: 0.32, vel: 0, goal: null, dragged: false, dirty: true });
  const live = useRef({ category, selected, playing });

  useEffect(() => {
    live.current = { category, selected, playing };
    view.current.dirty = true;
  }, [category, selected, playing]);

  // Turn the globe to face the chosen skill, or the middle of the chosen category.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const s = placed.find((p) => p.name === selected);
    if (s) view.current.goal = { yaw: -s.lon, pitch: Math.max(-0.65, Math.min(0.65, s.lat)) };
  }, [selected, placed]);
  useEffect(() => {
    if (category === 'All') return;
    const group = placed.filter((p) => p.category === category);
    view.current.goal = { yaw: -(group[0].lon + group[group.length - 1].lon) / 2, pitch: 0.12 };
  }, [category, placed]);

  useEffect(() => {
    const box = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const land = landPoints();
    const pin = fromLatLon((DELHI.lat * Math.PI) / 180, (DELHI.lon * Math.PI) / 180);
    const v = view.current;
    let W = 0;
    let H = 0;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let scrollY = window.scrollY;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = box.clientWidth;
      H = box.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      v.dirty = true;
    };

    const draw = () => {
      const { category: cat, selected: sel } = live.current;
      const R = Math.min(W / 3.1, H / 2.62);
      const cx = W / 2;
      const cy = H / 2;
      const [sy, cyw, sp, cp] = [Math.sin(v.yaw), Math.cos(v.yaw), Math.sin(v.pitch), Math.cos(v.pitch)];
      const spin = ([x, y, z]) => {
        const x1 = x * cyw + z * sy;
        const z1 = z * cyw - x * sy;
        return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
      };
      ctx.clearRect(0, 0, W, H);

      // Stars drift slightly with the turn, which gives the scene depth.
      ctx.fillStyle = '#fff';
      for (const [a, b, s] of STARS) {
        ctx.globalAlpha = 0.12 + s * 0.22;
        ctx.fillRect((((a + v.yaw * 0.03 * s) % 1) + 1) % 1 * W, b * H, s, s);
      }
      ctx.globalAlpha = 1;

      const ring = ({ r, tilt, roll, speed, color }, front) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(roll);
        ctx.strokeStyle = `rgba(${color},${front ? 0.5 : 0.16})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, R * r, R * r * Math.cos(tilt), 0, front ? 0 : Math.PI, front ? Math.PI : TAU);
        ctx.stroke();
        const a = clock * speed + v.yaw * 0.6 + r * 9;
        if (Math.sin(a) > 0 === front) {
          ctx.fillStyle = `rgb(${color})`;
          ctx.shadowColor = `rgb(${color})`;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * R * r, Math.sin(a) * R * r * Math.cos(tilt), front ? 3.5 : 2, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      };
      RINGS.forEach((o) => ring(o, false));

      // Atmosphere and planet body, lit from the top left.
      let g = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.32);
      g.addColorStop(0, 'rgba(216,180,138,.34)');
      g.addColorStop(0.35, 'rgba(216,180,138,.09)');
      g.addColorStop(1, 'rgba(216,180,138,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.32, 0, TAU);
      ctx.fill();
      g = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.5, R * 0.1, cx, cy, R);
      g.addColorStop(0, '#2c241b');
      g.addColorStop(0.55, '#13110f');
      g.addColorStop(1, '#08080b');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(224,185,136,.4)';
      ctx.stroke();

      // Continents, batched into a few brightness steps.
      const bands = [[], [], [], []];
      for (const p of land) {
        const q = spin(p);
        if (q[2] > 0.03) bands[Math.min(3, (q[2] * 4) | 0)].push(q);
      }
      const dot = R / 118;
      ctx.fillStyle = '#e0b988';
      bands.forEach((band, i) => {
        ctx.globalAlpha = 0.24 + i * 0.22;
        ctx.beginPath();
        for (const [x, y, z] of band) {
          const px = cx + x * R;
          const py = cy - y * R;
          const s = dot * (0.55 + z * 0.45);
          ctx.moveTo(px + s, py);
          ctx.arc(px, py, s, 0, TAU);
        }
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      const home = spin(pin);
      if (home[2] > 0.12) {
        const [px, py] = [cx + home[0] * R, cy - home[1] * R];
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.7)';
        ctx.beginPath();
        ctx.arc(px, py, 7 + (Math.sin(clock * 2.4) + 1) * 2, 0, TAU);
        ctx.stroke();
      }

      // Skill satellites: a beam from the surface on canvas, the SVG icon in the DOM.
      const spots = placed.map((s) => spin(s.pos));
      const active = (s) => cat === 'All' || s.category === cat;
      placed.forEach((s, i) => {
        const n = placed[i + 1];
        const a = spots[i];
        if (n && n.category === s.category && active(s) && a[2] > 0 && spots[i + 1][2] > 0) {
          const b = spots[i + 1];
          ctx.strokeStyle = `rgba(224,185,136,${Math.min(a[2], b[2]) * 0.55})`;
          ctx.beginPath();
          ctx.moveTo(cx + a[0] * R * LIFT, cy - a[1] * R * LIFT);
          ctx.quadraticCurveTo(cx + (a[0] + b[0]) * R * 0.82, cy - (a[1] + b[1]) * R * 0.82, cx + b[0] * R * LIFT, cy - b[1] * R * LIFT);
          ctx.stroke();
        }
        if (a[2] > 0) {
          ctx.strokeStyle = `rgba(255,255,255,${a[2] * (active(s) ? 0.4 : 0.08)})`;
          ctx.beginPath();
          ctx.moveTo(cx + a[0] * R, cy - a[1] * R);
          ctx.lineTo(cx + a[0] * R * LIFT, cy - a[1] * R * LIFT);
          ctx.stroke();
        }
        const el = iconRefs.current[i];
        if (!el) return;
        const [x, y, z] = a;
        const hidden = z < 0 && Math.hypot(x, y) * LIFT < 1.04;
        const near = (z + 1) / 2;
        const isSel = s.name === sel;
        const scale = (0.5 + near * 0.55) * (isSel && z > 0 ? 1.28 : 1) * Math.min(1.15, R / 190);
        el.style.transform = `translate(-50%,-50%) translate(${(cx + x * R * LIFT).toFixed(1)}px,${(cy - y * R * LIFT).toFixed(1)}px) scale(${scale.toFixed(3)})`;
        el.style.opacity = hidden ? 0 : ((active(s) ? 1 : 0.16) * (z < 0 ? 0.3 : 0.55 + z * 0.45)).toFixed(2);
        el.style.zIndex = Math.round(near * 100) + (isSel ? 100 : 0);
        el.style.pointerEvents = z > 0.05 ? 'auto' : 'none';
      });
      RINGS.forEach((o) => ring(o, true));
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (v.goal) {
        const k = 1 - Math.exp(-dt * 5);
        const dy = wrap(v.goal.yaw - v.yaw);
        const dp = v.goal.pitch - v.pitch;
        v.yaw += dy * k;
        v.pitch += dp * k;
        v.vel = 0;
        v.dirty = true;
        if (Math.abs(dy) + Math.abs(dp) < 0.004) {
          v.goal = null;
          v.rest = now + 2500;
        }
      } else if (!v.down) {
        if (Math.abs(v.vel) > 0.01) {
          v.yaw += v.vel * dt;
          v.vel *= Math.exp(-dt * 2.4);
          v.dirty = true;
        } else if (live.current.playing && now > (v.rest || 0)) {
          v.yaw += dt * 0.2;
        }
      }
      if (live.current.playing) {
        clock += dt;
        v.dirty = true;
      }
      if (v.dirty && W) {
        v.dirty = false;
        draw();
      }
    };

    const onScroll = () => {
      const d = window.scrollY - scrollY;
      scrollY = window.scrollY;
      if (Math.abs(d) < 400 && !v.goal) {
        v.yaw += d * 0.0022;
        v.dirty = true;
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    // Only spend frames while the globe is on screen.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      if (!e.isIntersecting) return;
      last = performance.now();
      scrollY = window.scrollY;
      raf = requestAnimationFrame(frame);
      window.addEventListener('scroll', onScroll, { passive: true });
    });
    io.observe(box);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [placed]);

  const down = (e) => {
    const v = view.current;
    v.down = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    v.dragged = false;
    v.vel = 0;
  };
  const move = (e) => {
    const v = view.current;
    if (!v.down) return;
    const dx = e.clientX - v.down.x;
    const dy = e.clientY - v.down.y;
    if (!v.dragged) {
      if (Math.hypot(dx, dy) < 6) return;
      v.dragged = true;
      v.goal = null;
      wrapRef.current.setPointerCapture(e.pointerId);
    }
    const dt = Math.max(8, e.timeStamp - v.down.t);
    v.yaw += dx * 0.006;
    v.pitch = Math.max(-0.9, Math.min(0.9, v.pitch + dy * 0.005));
    v.vel = Math.max(-5, Math.min(5, (dx * 6) / dt));
    v.down = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    v.dirty = true;
  };
  const up = () => {
    view.current.down = null;
  };

  // The list beside the globe offers the same choices to keyboard and screen-reader users.
  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
      className="absolute inset-0 touch-pan-y select-none cursor-grab active:cursor-grabbing"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      {placed.map((s, i) => {
        const [Icon, color] = skillIcons[s.name];
        return (
          <button
            key={s.name}
            type="button"
            tabIndex={-1}
            title={`${s.name} ${s.level}%`}
            ref={(el) => {
              iconRefs.current[i] = el;
            }}
            onClick={() => !view.current.dragged && onSelect(s.name)}
            style={{ opacity: 0, color }}
            className={`absolute left-0 top-0 w-12 h-12 grid place-items-center rounded-2xl border bg-[#111116] shadow-[0_8px_22px_rgba(0,0,0,.6)] cursor-pointer ${
              s.name === selected ? 'border-[#e0b988]' : 'border-white/20 hover:border-white/60'
            }`}
          >
            <Icon size={25} />
          </button>
        );
      })}
    </div>
  );
}
