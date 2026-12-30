'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiMenu, FiX } from 'react-icons/fi';
import { FaWhatsapp, FaPhone } from 'react-icons/fa';
import BrandLogo from './BrandLogo';
import { useExperience } from '@/lib/store/experience';

const menuItems = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Blog', path: '/blog' },
  { name: 'Contact', path: '/contact' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const viewPref = useExperience((s) => s.viewPref);
  const splashOpen = useExperience((s) => s.splashOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Do NOT show the navbar while the separate full-screen Welcome Splash is open on /
  if (pathname === '/' && splashOpen && viewPref !== 'simple') {
    return null;
  }

  const handleWhatsApp = () => {
    const message = encodeURIComponent("Hello! I'm interested in working together.");
    window.open(`https://wa.me/+916392525639?text=${message}`, '_blank');
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-white focus:text-black focus:font-semibold"
      >
        Skip to main content
      </a>

      <nav
        aria-label="Primary Navigation"
        className={`w-full transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[#08080c]/80 backdrop-blur-2xl border-white/[0.12] shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
            : 'bg-[#08080c]/55 backdrop-blur-xl border-white/[0.07]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
          <BrandLogo onClick={() => setMenuOpen(false)} />

          {/* Desktop Glass Pill Links */}
          <ul className="hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.09] backdrop-blur-md">
            {menuItems.map((item) => {
              const active = pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                      active
                        ? 'text-white bg-white/[0.14] border border-white/[0.14]'
                        : 'text-zinc-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right Action Controls */}
          <div className="hidden md:flex items-center gap-2.5 ml-auto lg:ml-0">
            <button
              type="button"
              onClick={handleWhatsApp}
              className="px-4 py-2 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-semibold tracking-wide transition-colors cursor-pointer"
            >
              Let&apos;s Talk
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label="Toggle navigation menu"
              className="p-2.5 -mr-2 rounded-lg text-zinc-300 hover:text-white"
            >
              {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Glass Drawer */}
        {menuOpen && (
          <div className="lg:hidden border-t border-white/[0.08] bg-[#08080c]/95 backdrop-blur-2xl px-4 py-5 space-y-4 max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain">
            <ul className="space-y-1">
              {menuItems.map((item) => (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    onClick={() => setMenuOpen(false)}
                    className={`block px-3.5 py-3 rounded-xl text-base font-medium ${
                      pathname === item.path
                        ? 'bg-white/[0.1] text-white'
                        : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="pt-3 border-t border-white/[0.08] flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleWhatsApp}
                className="flex-1 py-2.5 rounded-full bg-white text-black text-xs font-semibold"
              >
                Let&apos;s Talk
              </button>
              <a
                href="https://wa.me/+916392525639"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 grid place-items-center rounded-full border border-white/15 text-zinc-300"
              >
                <FaWhatsapp size={15} />
              </a>
              <a
                href="tel:+916392525639"
                aria-label="Call"
                className="w-9 h-9 grid place-items-center rounded-full border border-white/15 text-zinc-300"
              >
                <FaPhone size={13} />
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
