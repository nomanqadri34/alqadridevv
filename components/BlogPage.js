'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { FaLink, FaLinkedinIn, FaSearch, FaTwitter } from 'react-icons/fa';
import BookShelf from './blog/BookShelf';
import GuestPost from './blog/GuestPost';
import Slab from './home/Slab';
import { coverOf, formatDate, plainText, postHref, readTime, sharePost } from './blog/blogUtils';
import s from './blog/blog.module.css';

const CATEGORIES = ['All', 'Web Development', 'App Development', 'AI'];
const PER_PAGE = 6;
const SHARES = [['twitter', 'Twitter', FaTwitter], ['linkedin', 'LinkedIn', FaLinkedinIn], ['copy', 'link', FaLink]];

const fetchPosts = async () => {
  const { data } = await axios.get('/api/blogs', { timeout: 15000 });
  return data.filter((p) => p.status === 'published').map((p) => ({ ...p, category: p.category || 'Web Development' }));
};

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const listRef = useRef(null);

  const load = useCallback(
    () =>
      fetchPosts()
        .then((list) => {
          setPosts(list);
          setStatus(list.length ? 'ready' : 'empty');
        })
        .catch((err) => {
          console.warn('Blog posts failed to load:', err.message);
          setStatus('error');
        }),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);

  const q = query.trim().toLowerCase();
  const found = posts.filter(
    (p) => (category === 'All' || p.category === category) && (!q || `${p.title} ${plainText(p.content)}`.toLowerCase().includes(q)),
  );
  const pages = Math.ceil(found.length / PER_PAGE);
  const shown = found.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const turnTo = (n) => {
    setPage(n);
    listRef.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <div className={s.page}>
      <BookShelf
        posts={posts}
        status={status}
        onRetry={() => {
          setStatus('loading');
          load();
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24">
        {status === 'ready' && (
          <section ref={listRef} aria-label="All articles" className="scroll-mt-28">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-5">
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight">All articles</h2>
              <label className="relative block w-full sm:w-80">
                <span className="sr-only">Search articles</span>
                <FaSearch aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={14} />
                <input
                  type="search"
                  value={query}
                  placeholder="Search articles"
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-full border border-white/20 bg-black pl-11 pr-5 py-3 text-sm placeholder-zinc-500 focus:outline-none focus:border-[#e0b988]"
                />
              </label>
            </div>
            <div className="mb-12 flex flex-wrap items-center gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => {
                    setCategory(c);
                    setPage(1);
                  }}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors cursor-pointer ${
                    category === c ? 'bg-white text-black border-white' : 'text-zinc-300 border-white/15 hover:border-white/40 hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
              <p aria-live="polite" className="ml-2 text-sm text-zinc-400">
                {found.length} {found.length === 1 ? 'article' : 'articles'}
              </p>
            </div>

            {shown.length === 0 && <p className="py-16 text-lg text-zinc-300">No articles match. Try another word or category.</p>}
            <ul className={s.grid}>
              {shown.map((p) => (
                <li key={p._id}>
                  <Slab className={s.card}>
                    <Link href={postHref(p)} tabIndex={-1} aria-hidden="true">
                      {coverOf(p, 700) ? <img src={coverOf(p, 700)} alt="" loading="lazy" /> : <span className="block aspect-[16/9.5]" />}
                    </Link>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-xs text-[#e0b988]">{p.category} · {formatDate(p.createdAt)} · {readTime(p.content)}</p>
                      <h3 className="mt-3 text-lg font-semibold leading-snug line-clamp-2">
                        <Link href={postHref(p)} className="hover:text-[#e0b988] transition-colors">{plainText(p.title)}</Link>
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-zinc-400 line-clamp-3">{plainText(p.content).slice(0, 220)}</p>
                      <div className="mt-auto flex justify-end gap-1 pt-4">
                        {SHARES.map(([id, label, Icon]) => (
                          <button
                            key={id}
                            type="button"
                            aria-label={id === 'copy' ? `Copy link to ${p.title}` : `Share ${p.title} on ${label}`}
                            onClick={() => sharePost(id, p)}
                            className="w-9 h-9 grid place-items-center rounded-full text-zinc-400 hover:bg-white hover:text-black transition-colors cursor-pointer"
                          >
                            <Icon size={13} />
                          </button>
                        ))}
                      </div>
                    </div>
                  </Slab>
                </li>
              ))}
            </ul>

            {pages > 1 && (
              <nav aria-label="Article pages" className="mt-14 flex justify-center gap-2">
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-current={page === n ? 'page' : undefined}
                    aria-label={`Page ${n}`}
                    onClick={() => turnTo(n)}
                    className={`w-12 h-12 rounded-full border text-sm font-semibold transition-colors cursor-pointer ${
                      page === n ? 'bg-white text-black border-white' : 'border-white/20 text-zinc-300 hover:border-white/50'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </nav>
            )}
          </section>
        )}
        <GuestPost />
      </div>
    </div>
  );
}
