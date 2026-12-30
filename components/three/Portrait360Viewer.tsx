'use client';
import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { FaSyncAlt, FaCube, FaUserTie } from 'react-icons/fa';
import { playTone } from '@/lib/sound';

/**
 * Interactive 360° 3D Portrait Turntable Card:
 * - Works on ALL devices (desktop, mobile touch, and Simple-view fallback).
 * - Serves as the fast LCP poster image on first paint (`priority` Next/Image).
 * - Users can drag horizontally/vertically across full 360° or click "Spin 360°"
 *   to flip between the Stylized 3D Render and the Original Studio Portrait.
 */
export default function Portrait360Viewer() {
  const [rotY, setRotY] = useState(-14);
  const [rotX, setRotX] = useState(6);
  const [autoSpin, setAutoSpin] = useState(false);
  const [dragging, setDragging] = useState(false);
  const startRef = useRef({ x: 0, y: 0, rotY: -14, rotX: 6 });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setAutoSpin(false);
    startRef.current = { x: e.clientX, y: e.clientY, rotY, rotX };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    setRotY(startRef.current.rotY + dx * 0.75);
    setRotX(Math.max(-25, Math.min(25, startRef.current.rotX - dy * 0.35)));
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const spin180 = () => {
    playTone('click');
    setAutoSpin(false);
    setRotY((prev) => prev + 180);
  };

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Ambient Golden Halo */}
      <div
        className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-amber-500/25 via-amber-300/10 to-sky-400/20 blur-2xl pointer-events-none"
        aria-hidden="true"
      />

      {/* 3D Perspective Stage */}
      <div
        role="region"
        aria-label="Interactive 360 degree 3D portrait of Mohd Noman Qadri — drag to rotate"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setRotY((r) => r - 25);
          if (e.key === 'ArrowRight') setRotY((r) => r + 25);
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            spin180();
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ perspective: '1200px' }}
        className="relative w-64 h-80 sm:w-72 sm:h-96 md:w-80 md:h-[410px] cursor-grab active:cursor-grabbing touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-3xl"
      >
        <div
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
            transition: dragging ? 'none' : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`relative w-full h-full rounded-3xl ${autoSpin ? 'animate-[spin360_14s_linear_infinite]' : ''}`}
        >
          {/* Front Face: Stylized 3D Character Portrait */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className="absolute inset-0 rounded-3xl overflow-hidden border-2 border-amber-400/50 bg-zinc-950 shadow-[0_25px_70px_-15px_rgba(245,158,11,0.45)]"
          >
            <Image
              src="/assets/noman-3d-portrait.webp"
              alt="Mohd Noman Qadri — Stylized 3D Developer Avatar"
              fill
              priority
              sizes="(max-width: 640px) 256px, (max-width: 768px) 288px, 320px"
              className="object-cover object-top pointer-events-none"
            />
            <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-400">3D Stylized Avatar</p>
                <p className="text-sm font-semibold text-white">Mohd Noman Qadri</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-[11px] font-semibold text-amber-300">
                360°
              </span>
            </div>
          </div>

          {/* Back Face (180°): Original Studio Portrait + Credentials */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            className="absolute inset-0 rounded-3xl overflow-hidden border-2 border-sky-400/50 bg-zinc-950 shadow-[0_25px_70px_-15px_rgba(56,189,248,0.35)]"
          >
            <Image
              src="/assets/noman-portrait-original.jpg"
              alt="Mohd Noman Qadri — Studio Photograph"
              fill
              sizes="(max-width: 640px) 256px, (max-width: 768px) 288px, 320px"
              className="object-cover object-top pointer-events-none"
            />
            <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/90 via-black/55 to-transparent flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-sky-400">Studio Portrait</p>
                <p className="text-sm font-semibold text-white">Full Stack · AI/ML · Flutter</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-[11px] font-semibold text-sky-300">
                Real Photo
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Controls Bar */}
      <div className="mt-4 flex items-center gap-2 z-10">
        <button
          type="button"
          onClick={spin180}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-zinc-900/90 hover:bg-amber-500 text-zinc-200 hover:text-black border border-white/15 text-xs font-semibold transition-colors cursor-pointer"
          aria-label="Flip portrait 180 degrees between 3D avatar and studio photo"
        >
          <FaSyncAlt className="text-[11px]" />
          Flip 3D / Photo
        </button>
        <button
          type="button"
          onClick={() => {
            playTone('toggle');
            setAutoSpin((s) => !s);
          }}
          aria-pressed={autoSpin}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
            autoSpin
              ? 'bg-amber-500 text-black border-amber-400'
              : 'bg-zinc-900/90 text-zinc-200 border-white/15 hover:border-amber-400/50'
          }`}
        >
          {autoSpin ? <FaUserTie className="text-[11px]" /> : <FaCube className="text-[11px]" />}
          {autoSpin ? 'Pause 360°' : 'Auto-Orbit 360°'}
        </button>
      </div>
      <p className="mt-1.5 text-[11px] text-zinc-400">
        Drag card in any direction or use ← / → keys to inspect 360°
      </p>
    </div>
  );
}

