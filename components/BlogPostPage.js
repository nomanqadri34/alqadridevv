'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { FaArrowLeft, FaFacebookF, FaLink, FaLinkedinIn, FaTwitter } from 'react-icons/fa';
import Slab from './home/Slab';
import { authorPhoto, coverOf, formatDate, plainText, postHref, readTime, sharePost } from './blog/blogUtils';
import s from './blog/blog.module.css';

const SHARES = [['twitter', 'Share on Twitter', FaTwitter], ['facebook', 'Share on Facebook', FaFacebookF], ['linkedin', 'Share on LinkedIn', FaLinkedinIn], ['copy', 'Copy link', FaLink]];

async function loadPost(slug) {
  const all = axios.get('/api/blogs').then((r) => r.data);
  const post = await axios
    .get(`/api/blogs/${slug}`)
    .then((r) => r.data)
    .catch(async () => (await all).find((p) => p._id === slug || p.slug === slug));
  if (!post) return null;
  const list = await all.catch(() => []);
  const category = post.category || 'Web Development';
  const others = list.filter((p) => p._id !== post._id && p.status === 'published');
  // Same category first, then the newest of the rest.
  const related = [...others.filter((p) => p.category === category), ...others.filter((p) => p.category !== category)].slice(0, 3);
  return { post: { ...post, category }, related };
}

const back = (
  <Link href="/blog" className="inline-flex items-center gap-2.5 py-2.5 text-sm font-medium text-zinc-300 hover:text-white">
    <FaArrowLeft size={12} aria-hidden="true" /> All articles
  </Link>
);

export default function BlogPost({ slug }) {
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let live = true;
    loadPost(slug)
      .then((data) => live && setState(data ? { status: 'ready', ...data } : { status: 'missing' }))
      .catch(() => live && setState({ status: 'error' }));
    return () => {
      live = false;
    };
  }, [slug]);

  if (state.status !== 'ready') {
    const text = { loading: 'Loading article…', missing: 'This article could not be found.', error: 'The article could not be loaded. Please try again later.' };
    return (
      <div className={`${s.page} min-h-[70vh] grid place-content-center gap-6 px-4 text-center`}>
        <p role="status" className="text-lg text-zinc-300">{text[state.status]}</p>
        {state.status !== 'loading' && back}
      </div>
    );
  }

  const { post, related } = state;
  return (
    <div className={s.page}>
      <article className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-24">
        {back}
        <header className="mt-8 grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <p className="text-sm text-[#e0b988]">{post.category} · {formatDate(post.createdAt)} · {readTime(post.content)}</p>
            <h1 className="mt-4 text-2xl sm:text-4xl font-semibold leading-[1.1] tracking-tight text-balance">{plainText(post.title)}</h1>
            <div className="mt-7 flex items-center gap-3">
              {post.authorImage && <img src={authorPhoto(post)} alt="" className="w-11 h-11 rounded-full object-cover" />}
              <span className="font-medium text-zinc-200">{post.authorName || 'Al Qadri Dev'}</span>
            </div>
          </div>
          {coverOf(post, 1100) && (
            <div className="[perspective:1200px]">
              <Slab className="overflow-hidden" style={{ '--rest': 'rotateY(-16deg) rotateX(5deg)' }}>
                <img src={coverOf(post, 1100)} alt="" className="w-full max-h-[440px] object-cover rounded-[15px]" />
              </Slab>
            </div>
          )}
        </header>

        <div className="mx-auto mt-16 max-w-3xl">
          <div className={s.body} dangerouslySetInnerHTML={{ __html: post.content || '<p>No content available</p>' }} />
          <div className="mt-14 flex flex-wrap items-center gap-3 border-t border-white/15 pt-8">
            <p className="mr-2 font-medium">Share this article</p>
            {SHARES.map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                onClick={() => sharePost(id, post)}
                className="w-12 h-12 grid place-items-center rounded-full border border-white/20 text-zinc-200 hover:bg-white hover:text-black transition-colors cursor-pointer"
              >
                <Icon size={15} />
              </button>
            ))}
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-24">
            <h2 className="mb-10 text-3xl font-semibold tracking-tight">Keep reading</h2>
            <ul className={s.grid}>
              {related.map((r) => (
                <li key={r._id}>
                  <Slab className={s.card}>
                    <Link href={postHref(r)} className="block">
                      {coverOf(r, 700) && <img src={coverOf(r, 700)} alt="" loading="lazy" />}
                      <span className="block p-6">
                        <span className="text-xs text-[#e0b988]">{formatDate(r.createdAt)}</span>
                        <span className="mt-2 block text-lg font-semibold leading-snug line-clamp-2">{plainText(r.title)}</span>
                      </span>
                    </Link>
                  </Slab>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </div>
  );
}
