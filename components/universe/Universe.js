'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import gsap from 'gsap';
import Scene from './Scene';
import { useUniverse } from './store';
import { ITEMS, WALL, ROWS, sectionIndexOf, firstIndexOf, SECTIONS } from './items';
import { Splash, Hud, DetailDialog, ContactDialog, QuickView } from './Hud';
import SeoContent from './SeoContent';

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

const TOTAL_ASSETS = ITEMS.length + 1; // every panel texture + the character video

export default function Universe() {
  const [env, setEnvState] = useState(null);
  const [stage, setStage] = useState(0);
  const phase = useUniverse((s) => s.phase);
  const loaded = useUniverse((s) => s.loaded);
  const anyDialog = useUniverse((s) => !!s.open || s.contactOpen || s.quickOpen);
  const count = useRef(0);
  const tl = useRef(null);

  // environment detection (client only)
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 768px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || mobile;
    const e = { webgl: hasWebGL(), mobile, reduced, quality: lowEnd ? 'low' : 'high' };
    useUniverse.getState().setEnv({ mobile, reducedMotion: reduced });
    setEnvState(e);
  }, []);

  const onLoaded = useCallback(() => {
    count.current += 1;
    useUniverse.getState().setLoaded(Math.min(1, count.current / TOTAL_ASSETS));
  }, []);

  const finishIntro = useCallback(() => {
    tl.current?.kill();
    useUniverse.getState().intro.t = 1;
    setStage(3);
    useUniverse.getState().setPhase('world');
  }, []);

  // intro timeline: particles → arc → welcome text → (wait for assets) → portal → world
  useEffect(() => {
    if (!env?.webgl) return;
    const intro = useUniverse.getState().intro;
    if (env.reduced) return finishIntro();
    intro.t = 0;
    const t = gsap.timeline();
    // top view of the panel ring (the "donut") with the name in the centre …
    t.to(intro, { t: 0.18, duration: 0.9, ease: 'none' })
      .call(() => setStage(1))
      .to(intro, { t: 0.32, duration: 1.1, ease: 'none' })
      .call(() => setStage(2))
      .to(intro, { t: 0.45, duration: 1.6, ease: 'none' })
      .addPause('+=0', () => {
        // … hold until the essential media is ready (max 8 s) …
        const start = performance.now();
        const wait = () => {
          if (useUniverse.getState().loaded >= 0.999 || performance.now() - start > 8000) t.resume();
          else requestAnimationFrame(wait);
        };
        wait();
      })
      .call(() => setStage(3))
      // … then descend into the cylinder to eye level
      .to(intro, { t: 1, duration: 3.6, ease: 'none' })
      .call(() => useUniverse.getState().setPhase('world'));
    tl.current = t;
    return () => t.kill();
  }, [env, finishIntro]);

  // input: wheel / trackpad, drag / swipe, keyboard
  const wrap = useRef(null);
  useEffect(() => {
    const el = wrap.current;
    if (!el || !env?.webgl) return;
    const S = () => useUniverse.getState();
    const blocked = () => S().phase !== 'world' || S().inspect || !!S().open || S().contactOpen || S().quickOpen;
    let acc = 0;
    let lock = 0;
    const onWheel = (e) => {
      if (blocked()) return;
      e.preventDefault();
      const now = performance.now();
      acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (now < lock) return;
      if (Math.abs(acc) >= 60) {
        S().step(Math.sign(acc));
        acc = 0;
        lock = now + 260;
      }
    };
    let down = null;
    const onDown = (e) => {
      if (blocked() || e.button > 0) return;
      down = { x: e.clientX, y: e.clientY };
      S().setEnv({ dragMoved: false });
    };
    const onMove = (e) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (Math.abs(dx) > 6) S().setEnv({ dragMoved: true });
      S().setDrag((-dx / 260) * WALL.colStep);
    };
    const onUp = (e) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      const dy = e.clientY - down.y;
      down = null;
      const n = Math.round(S().drag / WALL.colStep); // whole columns, keep the row
      if (n) S().go(S().index + n * ROWS);
      else if (env.mobile && Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.5) S().step(dy < 0 ? 1 : -1);
      else S().setDrag(0);
      setTimeout(() => S().setEnv({ dragMoved: false }), 0);
    };
    const onKey = (e) => {
      const st = S();
      if (e.target.closest?.('input, textarea, [role="dialog"]')) return;
      if (st.phase !== 'world') return;
      if (e.key === 'Escape' && st.inspect) return st.setInspect(false);
      if (blocked()) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') st.step(1);
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') st.step(-1);
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const s = sectionIndexOf(st.index) + (e.key === 'ArrowDown' ? 1 : -1);
        if (s >= 0 && s < SECTIONS.length) st.go(firstIndexOf(SECTIONS[s].id));
      } else if (e.key === 'Enter' && e.target === document.body) st.activate(ITEMS[st.index]);
      else return;
      e.preventDefault();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', onKey);
    };
  }, [env]);

  if (!env) return <div className="fixed inset-0 bg-[#04070d]" />;

  if (!env.webgl) {
    return (
      <div className="min-h-screen bg-[#04070d] px-5 py-16 sm:px-10">
        <div className="mx-auto max-w-5xl">
          <p className="mb-6 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
            Your browser can&apos;t show the 3D universe (WebGL is unavailable), so here is the full portfolio as a page.
          </p>
          <SeoContent visible headingLevel={2} />
        </div>
      </div>
    );
  }

  return (
    <div ref={wrap} className="fixed inset-0 touch-none select-none overflow-hidden bg-[#04070d]">
      <Canvas
        dpr={env.mobile ? [1, 1.5] : [1, 1.75]}
        camera={{ position: [0, 1.6, 11], fov: env.mobile ? 62 : 44, near: 0.1, far: 120 }}
        gl={{ antialias: env.quality !== 'high', powerPreference: 'high-performance', alpha: false }}
        aria-hidden="true"
      >
        <Scene mobile={env.mobile} quality={env.quality} onLoaded={onLoaded} />
      </Canvas>
      {phase !== 'world' && <Splash stage={stage} loaded={loaded} onSkip={finishIntro} />}
      {phase === 'world' && !anyDialog && <Hud />}
      {phase === 'world' && anyDialog && <HudBehindDialog />}
      <DetailDialog />
      <ContactDialog />
      <QuickView />
    </div>
  );
}

/** Keep the HUD visible (but inert) while a dialog is open. */
function HudBehindDialog() {
  return (
    <div inert aria-hidden="true" className="pointer-events-none opacity-40">
      <Hud />
    </div>
  );
}
