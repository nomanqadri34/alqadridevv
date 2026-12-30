'use client';
import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import s from './about.module.css';

/* All-keyframe WebM with alpha: every frame can be sought instantly, both ways. */
const SRC = '/about/noman-studio.webm';
const POSTER = '/about/noman-studio-poster.webp';

/** True when the browser really decodes the WebM's alpha (Safari paints it black). */
function hasAlpha(video) {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 9;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, 16, 9);
    return ctx.getImageData(0, 0, 1, 1).data[3] < 40;
  } catch {
    return false;
  }
}

/**
 * Background-free video of Noman, driven by `progress` (a 0..1 motion value)
 * rather than by time. The still poster shows until a transparent frame is
 * confirmed, and stays for Safari. It also runs under reduced motion: nothing
 * moves by itself, each frame is a direct response to the visitor's scroll.
 */
export default function StudioVideo({ progress }) {
  const ref = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    // One seek at a time; when it lands, catch up with wherever the scroll is now.
    const seek = () => {
      if (video.readyState < 1 || video.seeking) return;
      const t = progress.get() * (video.duration - 0.03);
      if (Math.abs(video.currentTime - t) > 0.015) video.currentTime = t;
    };
    const onData = () => {
      setLive(hasAlpha(video));
      seek();
    };
    const raf = video.readyState >= 2 ? requestAnimationFrame(onData) : 0;
    const unsubscribe = progress.on('change', seek);
    video.addEventListener('loadeddata', onData);
    video.addEventListener('seeked', seek);
    return () => {
      cancelAnimationFrame(raf);
      unsubscribe();
      video.removeEventListener('loadeddata', onData);
      video.removeEventListener('seeked', seek);
    };
  }, [progress]);

  return (
    <>
      <Image
        src={POSTER}
        alt="Mohd Noman Qadri in a black leather jacket and red tie, holding a phone and an open laptop"
        fill
        priority
        unoptimized
        className={s.studioLayer}
        style={{ opacity: live ? 0 : 1 }}
      />
      <video
        ref={ref}
        src={SRC}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        className={s.studioLayer}
        style={{ opacity: live ? 1 : 0 }}
      />
    </>
  );
}
