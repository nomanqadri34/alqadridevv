'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { usePrefersReducedMotion } from '../services/usePrefersReducedMotion';
import GridFloor from '../home/GridFloor';
import { coverOf, formatDate, plainText, postHref, readTime } from './blogUtils';
import s from './blog.module.css';

const TONES = [['#3a2d1f', '#17120e'], ['#1f3040', '#0d141b'], ['#38263f', '#150f19'], ['#1e382e', '#0c1713'], ['#402525', '#1a0f0f'], ['#2b2d37', '#111217']];
const round = 'w-12 h-12 grid place-items-center rounded-full border border-white/25 text-white hover:bg-white hover:text-black disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer';

/** Where each book stands: the open one faces out, the rest are angled so their spines can be read. */
function pose(i, active, count, { width, w }) {
  const d = i - active;
  const step = Math.min(w * 0.3, Math.max(w * 0.22, (width - w * 1.6) / Math.max(1, count - 1)));
  // The row slides as you browse, so the open book starts at the left and ends at the right.
  const reach = Math.max(0, width / 2 - w * 0.72);
  const slide = (active / Math.max(1, count - 1) - 0.5) * 2 * reach;
  const x = d === 0 ? 0 : Math.sign(d) * w * (d > 0 ? 0.66 : 0.5) + (d - Math.sign(d)) * step;
  return { x: x + slide, rotateY: d === 0 ? 24 : 64, z: d === 0 ? 90 : -Math.abs(d) * 8 };
}

export default function BookShelf({ posts, status, onRetry }) {
  const ref = useRef(null);
  const dragged = useRef(false);
  const router = useRouter();
  const calm = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [size, setSize] = useState({ width: 760, w: 230, h: 330 });
  const books = status === 'ready' ? posts : Array.from({ length: 9 }, (_, i) => ({ _id: `ghost-${i}` }));
  const post = status === 'ready' ? posts[active] : null;
  const go = (step) => setActive((a) => Math.min(books.length - 1, Math.max(0, a + step)));

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      const h = Math.round(Math.min(height * 0.68, 430, width * (width < 500 ? 0.72 : 0.5)));
      setSize({ width, h, w: Math.round(h * 0.7) });
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  return (
    <section className={s.stage} aria-label="Latest articles">
      <GridFloor />
      <div className={s.copy}>
        <h1>Tech Insights</h1>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
          Deep dives into Web Development, Artificial Intelligence, and the future of technology.
        </p>

        {status === 'error' && (
          <div role="alert" className="mt-8 max-w-sm border-t border-white/15 pt-6">
            <p className="text-zinc-200">The articles could not be loaded.</p>
            <button type="button" onClick={onRetry} className="mt-4 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black hover:bg-[#e0b988] transition-colors cursor-pointer">
              Try again
            </button>
          </div>
        )}
        {status === 'loading' && <p role="status" className="mt-8 border-t border-white/15 pt-6 text-sm text-zinc-400">Loading articles…</p>}

        {post && (
          <>
            <div aria-live="polite" className="mt-7 max-w-md border-t border-white/15 pt-6 sm:min-h-[132px]">
              <p className="text-sm text-[#e0b988]">
                {post.category} · {formatDate(post.createdAt)} · {readTime(post.content)}
              </p>
              <h2 className="mt-2 text-xl sm:text-2xl font-semibold leading-snug tracking-tight line-clamp-3">{plainText(post.title)}</h2>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <Link href={postHref(post)} className="mr-2 inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-black hover:bg-[#e0b988] transition-colors">
                Read article <FaArrowRight size={11} aria-hidden="true" />
              </Link>
              <button type="button" aria-label="Previous book" disabled={active === 0} onClick={() => go(-1)} className={round}><FaArrowLeft size={13} /></button>
              <button type="button" aria-label="Next book" disabled={active === books.length - 1} onClick={() => go(1)} className={round}><FaArrowRight size={13} /></button>
            </div>
          </>
        )}
      </div>

      <motion.div
        ref={ref}
        className={s.shelf}
        style={{ '--w': `${size.w}px`, '--h': `${size.h}px`, '--t': `${Math.round(size.h * 0.125)}px` }}
        onPointerDownCapture={() => {
          dragged.current = false;
        }}
        onPanStart={() => {
          dragged.current = true;
        }}
        onPanEnd={(_, info) => Math.abs(info.offset.x) > 40 && go(info.offset.x < 0 ? 1 : -1)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1);
          if (e.key === 'ArrowLeft') go(-1);
        }}
      >
        <div className={s.rail}>
          {books.map((b, i) => (
            <motion.button
              key={b._id}
              type="button"
              disabled={!post}
              aria-label={post ? plainText(b.title) : undefined}
              aria-hidden={!post}
              aria-pressed={post ? i === active : undefined}
              className={`${s.book} ${post ? '' : s.ghost}`}
              style={{ '--hi': post ? TONES[i % 6][0] : '#1a1a1f', '--lo': post ? TONES[i % 6][1] : '#0b0b0e' }}
              initial={calm ? false : { x: 900, rotateY: 64, z: -200 }}
              animate={pose(i, active, books.length, size)}
              transition={calm ? { duration: 0 } : { type: 'spring', stiffness: 110, damping: 19, delay: 0 }}
              onClick={() => {
                if (dragged.current) return;
                if (i === active) router.push(postHref(b));
                else setActive(i);
              }}
            >
              <span className={s.front}>
                {post && (
                  <>
                    {coverOf(b, 500) && <img src={coverOf(b, 500)} alt="" draggable={false} />}
                    <b>{plainText(b.title)}</b>
                    <i>{b.authorName}</i>
                  </>
                )}
              </span>
              <span className={s.spine}>{post && <em>{plainText(b.title)}</em>}</span>
              <span className={s.top} />
              <span className={s.edge} />
            </motion.button>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
