'use client';

import { useEffect, useRef } from 'react';
import { FaArrowsAltV, FaChevronLeft, FaChevronRight, FaTimes } from 'react-icons/fa';
import type { GalleryTile } from '@/lib/data/gallery';

const round =
  'grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 text-zinc-200 transition-colors hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e0b988]';

/** Title and controls for whatever is on the glass monitor. */
export default function MonitorConsole({
  tile,
  index,
  total,
  active,
  onPrev,
  onNext,
  onScroll,
  onDetails,
  onClose,
}: {
  tile: GalleryTile;
  index: number;
  total: number;
  /** False while the detail window is on top and owns the keyboard. */
  active: boolean;
  onPrev: () => void;
  onNext: () => void;
  onScroll: () => void;
  onDetails: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onPrev();
      else if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, onClose, onPrev, onNext]);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={`${tile.title} on the monitor`}
      tabIndex={-1}
      onPointerDown={(e) => e.stopPropagation()}
      className="absolute bottom-3 left-1/2 z-20 flex w-[min(94vw,56rem)] -translate-x-1/2 cursor-default flex-col gap-3 rounded-2xl border border-white/15 bg-[#09090d]/95 px-4 py-3 outline-none md:flex-row md:items-center md:gap-5 lg:bottom-5 lg:w-[min(56rem,calc(100vw-22rem))]"
    >
      <div className="min-w-0 flex-1" aria-live="polite">
        <p className="truncate text-sm font-semibold text-white">{tile.title}</p>
        <p className="mt-0.5 truncate text-xs text-zinc-400">{tile.subtitle || tile.description}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button type="button" onClick={onPrev} aria-label="Previous card" className={round}>
          <FaChevronLeft size={11} />
        </button>
        <span className="min-w-11 text-center text-xs tabular-nums text-zinc-400">
          {index + 1} / {total}
        </span>
        <button type="button" onClick={onNext} aria-label="Next card" className={round}>
          <FaChevronRight size={11} />
        </button>
        <button type="button" onClick={onScroll} aria-label="Slide the page" title="Slide the page" className={round}>
          <FaArrowsAltV size={13} />
        </button>
        <button
          type="button"
          onClick={onDetails}
          className="ml-1 cursor-pointer whitespace-nowrap rounded-full bg-[#e0b988] px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-[#efcfa3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Full details
        </button>
        <button type="button" onClick={onClose} aria-label="Close monitor" className={`${round} ml-auto`}>
          <FaTimes size={12} />
        </button>
      </div>
    </div>
  );
}
