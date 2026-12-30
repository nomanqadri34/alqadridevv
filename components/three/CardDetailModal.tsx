'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import {
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
  FaGithub,
  FaGooglePlay,
  FaCheck,
} from 'react-icons/fa';
import type { GalleryTile } from '@/lib/data/gallery';
import CardDetailStage, { TechGlyph } from './CardDetailStage';

type ModalProps = {
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
};

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

/* Browsing turns the card in the direction of travel. */
const pageVariants: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 90, rotateY: dir * 28 }),
  center: {
    opacity: 1,
    x: 0,
    rotateY: 0,
    transition: { duration: 0.5, ease: EASE_OUT, staggerChildren: 0.05, delayChildren: 0.06 },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir * -70,
    rotateY: dir * -20,
    transition: { duration: 0.16, ease: 'easeIn' },
  }),
};
const flatPageVariants: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.15 } },
  exit: { opacity: 0, transition: { duration: 0.1 } },
};
const itemVariants: Variants = {
  enter: { opacity: 0, y: 14 },
  center: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
};
const flatItemVariants: Variants = { enter: { opacity: 1 }, center: { opacity: 1 } };

function CtaLink({
  cta,
  primary = false,
  onClose,
}: {
  cta: { label: string; href: string; external?: boolean };
  primary?: boolean;
  onClose: () => void;
}) {
  const className = `inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold transition-[background-color,transform] duration-200 active:scale-[0.97] ${FOCUS_RING} ${
    primary
      ? 'bg-white text-black hover:bg-zinc-200'
      : 'border border-white/15 bg-white/[0.05] text-zinc-100 hover:bg-white/[0.12]'
  }`;
  if (!cta.external) {
    return (
      <Link href={cta.href} onClick={onClose} className={className}>
        {cta.label}
        {primary && <FaChevronRight size={9} aria-hidden="true" />}
      </Link>
    );
  }
  return (
    <a href={cta.href} target="_blank" rel="noopener noreferrer" className={className}>
      {cta.href.includes('play.google.com') && <FaGooglePlay size={12} aria-hidden="true" />}
      {cta.href.includes('github.com') && <FaGithub size={14} aria-hidden="true" />}
      {cta.label}
      {primary && <FaExternalLinkAlt size={10} aria-hidden="true" />}
    </a>
  );
}

function DetailDialog({
  tile,
  index,
  total,
  onClose,
  onPrev,
  onNext,
}: ModalProps & { tile: GalleryTile }) {
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const [dir, setDir] = useState(1);

  const goPrev = useCallback(() => {
    setDir(-1);
    onPrev();
  }, [onPrev]);
  const goNext = useCallback(() => {
    setDir(1);
    onNext();
  }, [onNext]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose();
      if (e.key === 'Tab') {
        const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button, video[controls]',
        );
        if (!nodes?.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === panelRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      // Arrow keys belong to the video scrubber while it has focus.
      if (total < 2 || (e.target as HTMLElement | null)?.tagName === 'VIDEO') return;
      if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, goPrev, goNext, total]);

  // Move focus into the dialog and hold the page still behind it.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const { overflow, paddingRight } = root.style;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = overflow;
      root.style.paddingRight = paddingRight;
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  const { details, accent } = tile;
  const highlights = details.highlights ?? [];
  const hasMedia = Boolean(tile.video || tile.detailImage || tile.texture);
  const item = reduced ? flatItemVariants : itemVariants;
  const navButton = `grid h-8 w-8 place-items-center rounded-full text-zinc-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer ${FOCUS_RING}`;

  return (
    <motion.div
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-3 backdrop-blur-md sm:p-5"
      style={{ perspective: 1500 }}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={tile.title}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 70, z: -320, rotateX: 18 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, z: 0, rotateX: 0 }}
        exit={
          reduced
            ? { opacity: 0 }
            : {
                opacity: 0,
                y: 40,
                z: -200,
                rotateX: -8,
                transition: { duration: 0.2, ease: 'easeIn' },
              }
        }
        transition={{ type: 'spring', stiffness: 170, damping: 22, mass: 0.9 }}
        className="relative flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/[0.14] bg-[#0b0c11] shadow-[0_40px_120px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.12)] outline-none lg:h-[min(94dvh,660px)]"
      >
        {/* Toolbar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3 text-[13px]">
            <span className="truncate font-semibold sm:shrink-0" style={{ color: accent }}>
              {tile.badge}
            </span>
            {tile.metaRight && (
              <span className="hidden truncate text-zinc-400 sm:inline">{tile.metaRight}</span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {total > 1 && (
              <div className="flex items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous card"
                  title="Previous card (←)"
                  className={navButton}
                >
                  <FaChevronLeft size={11} />
                </button>
                <span className="min-w-14 text-center text-xs tabular-nums text-zinc-300">
                  {index + 1} / {total}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next card"
                  title="Next card (→)"
                  className={navButton}
                >
                  <FaChevronRight size={11} />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close card details"
              title="Close (Esc)"
              className={`grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-white/10 bg-white/[0.06] text-zinc-200 transition-colors hover:bg-white hover:text-black ${FOCUS_RING}`}
            >
              <FaTimes size={13} />
            </button>
          </div>
          {/* Position in the deck */}
          {total > 1 && (
            <motion.div
              aria-hidden="true"
              className="absolute left-0 top-0 h-0.5 w-full origin-left"
              style={{ backgroundColor: accent }}
              initial={false}
              animate={{ scaleX: (index + 1) / total }}
              transition={{ duration: reduced ? 0 : 0.5, ease: EASE_OUT }}
            />
          )}
        </div>

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={tile.id}
            custom={dir}
            variants={reduced ? flatPageVariants : pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            style={{ transformPerspective: 1400 }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto p-4 [scrollbar-color:rgba(255,255,255,0.22)_transparent] [scrollbar-width:thin] sm:p-6 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] lg:gap-8 lg:overflow-hidden">
              {/* 3D stage + facts */}
              <div className="flex flex-col gap-4 lg:col-span-6 lg:min-h-0">
                <CardDetailStage tile={tile} />
                {highlights.length > 0 && (
                  <motion.dl
                    variants={item}
                    className={`grid shrink-0 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 ${
                      highlights.length % 3 === 0 ? 'grid-cols-3' : 'grid-cols-2'
                    }`}
                  >
                    {highlights.map((h, i) => (
                      <div
                        key={h.label}
                        className={`bg-[#101118] px-3.5 py-3 ${
                          highlights.length % 3 !== 0 &&
                          highlights.length % 2 === 1 &&
                          i === highlights.length - 1
                            ? 'col-span-2'
                            : ''
                        }`}
                      >
                        <dt className="text-xs text-zinc-400">{h.label}</dt>
                        <dd className="mt-0.5 text-sm font-semibold leading-snug text-white">
                          {h.value}
                        </dd>
                      </div>
                    ))}
                  </motion.dl>
                )}
              </div>

              {/* Specification */}
              <div
                tabIndex={-1}
                className="outline-none [scrollbar-color:rgba(255,255,255,0.22)_transparent] [scrollbar-width:thin] lg:col-span-6 lg:min-h-0 lg:overflow-y-auto lg:pb-8 lg:pr-4 lg:[mask-image:linear-gradient(to_bottom,black_calc(100%-32px),transparent)]"
              >
                <motion.div variants={item}>
                  {details.eyebrow && <p className="text-[13px] text-zinc-400">{details.eyebrow}</p>}
                  <h2 className="mt-1 text-balance text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
                    {tile.title}
                  </h2>
                </motion.div>
                <motion.p
                  variants={item}
                  className="mt-3 text-pretty text-sm leading-relaxed text-zinc-300"
                >
                  {details.overview}
                </motion.p>

                {details.bullets && details.bullets.length > 0 && (
                  <div className="mt-6">
                    <motion.h3 variants={item} className="text-sm font-semibold text-white">
                      {details.bulletsTitle || 'Highlights'}
                    </motion.h3>
                    <ul className="mt-3 space-y-3">
                      {details.bullets.map((b) => (
                        <motion.li
                          key={b}
                          variants={item}
                          className="flex items-start gap-3 text-sm leading-relaxed text-zinc-300"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full"
                            style={{ backgroundColor: `${accent}26`, color: accent }}
                          >
                            <FaCheck size={9} />
                          </span>
                          <span>{b}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Cards without media already show these in the orbit */}
                {hasMedia && tile.chips.length > 0 && (
                  <motion.ul variants={item} className="mt-6 flex flex-wrap gap-2">
                    {tile.chips.map((c) => (
                      <li
                        key={c}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-zinc-200"
                      >
                        <TechGlyph label={c} className="h-3.5 w-3.5" />
                        {c}
                      </li>
                    ))}
                  </motion.ul>
                )}
              </div>
            </div>

            {/* Actions stay in view however long the card is */}
            {(details.primaryCta || details.secondaryCta) && (
              <div className="flex shrink-0 flex-wrap items-center gap-2.5 border-t border-white/[0.08] px-4 py-3 sm:px-6 lg:justify-end">
                {details.primaryCta && <CtaLink cta={details.primaryCta} primary onClose={onClose} />}
                {details.secondaryCta && <CtaLink cta={details.secondaryCta} onClose={onClose} />}
                {details.moreCtas?.map((c) => <CtaLink key={c.href} cta={c} onClose={onClose} />)}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

/**
 * Card detail dialog: swings in from depth, turns like a card when browsing,
 * and pairs a 3D stage (orbiting stack tiles or tilting media) with the spec.
 * Esc closes, Left/Right browse. Motion collapses to fades for reduced motion.
 */
export default function CardDetailModal({
  tile,
  ...rest
}: ModalProps & { tile: GalleryTile | null }) {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>{tile && <DetailDialog key="card-detail" tile={tile} {...rest} />}</AnimatePresence>,
    document.body,
  );
}
