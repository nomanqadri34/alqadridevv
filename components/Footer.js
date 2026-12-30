import React from 'react';
import Link from 'next/link';
import { FaTwitter, FaInstagram, FaLinkedin, FaGithub, FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from 'react-icons/fa';
import BrandLogo from './BrandLogo';
import { site } from '@/lib/site';

const socials = [
  { icon: FaGithub, href: 'https://github.com/nomanqadri34', label: 'GitHub' },
  { icon: FaLinkedin, href: 'https://www.linkedin.com/in/mohd-noman-qadri-6937721b6/', label: 'LinkedIn' },
  { icon: FaTwitter, href: 'https://twitter.com/nomanqadri34', label: 'Twitter' },
  { icon: FaInstagram, href: 'https://instagram.com/noman_qadri_', label: 'Instagram' },
];

const columns = [
  {
    title: 'Navigate',
    links: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
      { name: 'Services', path: '/#services' },
      { name: 'Experience', path: '/#experience' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { name: 'Research', path: '/#research' },
      { name: 'Blog', path: '/blog' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/[0.08] bg-black text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 lg:pt-16 pb-10 grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-9 lg:gap-12">
        <div className="col-span-2 lg:col-span-4 space-y-5">
          <BrandLogo />
          <p className="text-sm leading-relaxed max-w-sm">
            Full-stack web, Flutter mobile and AI/ML engineering by Mohd Noman Qadri. Built with care for performance,
            accessibility and scale.
          </p>
          <div className="flex gap-2">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="w-11 h-11 lg:w-9 lg:h-9 grid place-items-center rounded-lg border border-white/10 text-zinc-400 hover:text-white hover:border-white/25 transition-colors"
              >
                <s.icon size={15} />
              </a>
            ))}
          </div>
        </div>

        {columns.map((col) => (
          <div key={col.title} className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500 mb-4">{col.title}</h3>
            <ul className="lg:space-y-2.5">
              {col.links.map((l) => (
                <li key={l.path}>
                  <Link href={l.path} className="block py-2 lg:py-0 text-sm hover:text-white transition-colors">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="col-span-2 lg:col-span-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500 mb-4">Get in touch</h3>
          <ul className="lg:space-y-3 text-sm">
            <li className="flex items-center gap-3 py-2 lg:py-0">
              <FaEnvelope className="text-zinc-500 shrink-0" />
              <a href={`mailto:${site.email}`} className="py-1.5 lg:py-0 hover:text-white transition-colors">{site.email}</a>
            </li>
            <li className="flex items-center gap-3 py-2 lg:py-0">
              <FaPhoneAlt className="text-zinc-500 shrink-0" />
              <a href={`tel:${site.phone}`} className="py-1.5 lg:py-0 hover:text-white transition-colors">{site.phoneDisplay}</a>
            </li>
            <li className="flex items-center gap-3 py-2 lg:py-0">
              <FaMapMarkerAlt className="text-zinc-500 shrink-0" />
              <span>New Delhi, India</span>
            </li>
          </ul>
          <Link
            href="/contact"
            className="mt-5 inline-flex items-center gap-2 px-5 py-3 lg:px-4 lg:py-2.5 rounded-lg text-sm font-semibold bg-white text-black hover:bg-zinc-200 transition-colors"
          >
            Start a project &rarr;
          </Link>
        </div>
      </div>

      <div className="border-t border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-zinc-500">
          <p>&copy; {new Date().getFullYear()} Al Qadri Dev. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="py-2 lg:py-0 hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms-of-service" className="py-2 lg:py-0 hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
