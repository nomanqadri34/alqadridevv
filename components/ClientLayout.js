'use client';
import React, { useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useExperience } from '@/lib/store/experience';
import { detectTier } from '@/lib/three/detectTier';

/**
 * Clean architectural layout shell:
 * - Zero cursor glow, zero blocking preloaders, zero scroll hijacking, zero post-processing effects.
 * - Detects WebGL/device tier once on mount so mobile & reduced-motion users
 *   get the fast lightweight fallback automatically.
 */
export default function ClientLayout({ children }) {
  const setTier = useExperience((s) => s.setTier);
  const setViewPref = useExperience((s) => s.setViewPref);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('aqd:view');
      if (saved === 'simple' || saved === 'auto') setViewPref(saved);
    } catch {}
    setTier(detectTier());
  }, [setTier, setViewPref]);

  return (
    <div className="flex flex-col min-h-screen relative bg-[#08080a] text-zinc-100 selection:bg-white selection:text-black">
      <Navbar />
      <main id="main-content" className="flex-grow relative z-10">
        {children}
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
    </div>
  );
}
