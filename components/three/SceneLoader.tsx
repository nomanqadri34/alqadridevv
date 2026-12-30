'use client';
import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useExperience } from '@/lib/store/experience';
import { detectTier } from '@/lib/three/detectTier';

const DynamicScene = dynamic(() => import('./Scene'), {
  ssr: false,
});

/**
 * Mounts the WebGL `<Scene>` strictly AFTER first paint so LCP is never delayed,
 * and unmounts cleanly when the user selects "Simple view" or is on a route
 * that doesn't use the 3D background (e.g. `/admin/dashboard`).
 */
export default function SceneLoader() {
  const pathname = usePathname();
  const tier = useExperience((s) => s.tier);
  const viewPref = useExperience((s) => s.viewPref);
  const setTier = useExperience((s) => s.setTier);
  const setViewPref = useExperience((s) => s.setViewPref);
  const [mountCanvas, setMountCanvas] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('aqd:view');
      if (saved === 'simple' || saved === 'auto') setViewPref(saved);
    } catch {}
    const detected = detectTier();
    setTier(detected);

    // Defer WebGL mount until after first paint / idle so Core Web Vitals stay fast
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(() => setMountCanvas(true), { timeout: 900 });
    } else {
      timerId = setTimeout(() => setMountCanvas(true), 220);
    }
    return () => {
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') win.cancelIdleCallback(idleId);
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [setTier, setViewPref]);

  // Only show full 3D island corridor on the home page (other routes stay crisp & fast)
  if (pathname !== '/') return null;
  if (!mountCanvas || !tier || tier === 'simple' || viewPref === 'simple') return null;

  return <DynamicScene tier={tier} />;
}

