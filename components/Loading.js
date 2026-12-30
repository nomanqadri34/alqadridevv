'use client';
import React from 'react';
import { useProgress } from '@react-three/drei';
import { useExperience } from '@/lib/store/experience';

/**
 * Non-blocking 3D Asset Loader HUD:
 * Displays a sleek floating progress indicator in the bottom-right corner
 * while 3D textures/models stream in — never blocks first paint, SSR content,
 * or Core Web Vitals (LCP).
 */
const Loading = () => {
  const { active, progress } = useProgress();
  const tier = useExperience((s) => s.tier);
  const viewPref = useExperience((s) => s.viewPref);

  if (!active || tier === 'simple' || viewPref === 'simple' || progress >= 100) {
    return null;
  }

  const pct = Math.min(100, Math.max(5, Math.round(progress)));

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-zinc-950/90 border border-white/15 text-xs text-zinc-200 shadow-2xl backdrop-blur-xl pointer-events-none"
    >
      <div className="w-4 h-4 rounded-sm border-2 border-white/25 border-t-transparent animate-spin" />
      <div className="flex flex-col">
        <span className="font-semibold text-zinc-200">Loading 3D Studio · {pct}%</span>
        <div className="w-28 h-1 mt-1 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-white transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default Loading;
