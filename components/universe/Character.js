'use client';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useUniverse } from './store';

/**
 * The centre character, from the transparent turntable video (public/media/noman-360.webm).
 *
 * The source video turns from the front (frame 0) through the right side to the back (frame 72),
 * then dissolves back to the front. In "inspect" mode the frame is picked from the camera's angle
 * around the character; the opposite half (his left side) is the mirrored right-side frame,
 * because the source footage only covers half a turn.
 *
 * Browsers without VP9-alpha video (Safari / iOS WebKit) use the same frames as WebP images.
 */
const FPS = 24;
const BACK_FRAME = 72;
const HEIGHT = 1.86;
const WIDTH = HEIGHT * (360 / 900);

const supportsAlphaWebm = () => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const webkitOnly = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua);
  const iOS = /iPad|iPhone|iPod/.test(ua);
  const v = document.createElement('video');
  return !webkitOnly && !iOS && v.canPlayType('video/webm; codecs="vp9"') !== '';
};

function useFrameSource(onLoaded) {
  return useMemo(() => {
    if (supportsAlphaWebm()) {
      const video = document.createElement('video');
      video.src = '/media/noman-360.webm';
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.crossOrigin = 'anonymous';
      let done = false;
      const ready = () => !done && ((done = true), onLoaded());
      video.addEventListener('canplaythrough', ready, { once: true });
      video.addEventListener('error', ready, { once: true });
      const texture = new THREE.VideoTexture(video);
      texture.colorSpace = THREE.SRGBColorSpace;
      let wanted = -1;
      return {
        texture,
        play: () => video.paused && video.play().catch(() => {}),
        show: (f) => {
          if (!video.paused) video.pause();
          if (f === wanted || video.seeking) return;
          wanted = f;
          video.currentTime = (f + 0.5) / FPS;
        },
        dispose: () => {
          video.pause();
          video.removeAttribute('src');
          video.load();
          texture.dispose();
        },
      };
    }
    // Image-sequence fallback (Safari): same frames, drawn into one canvas texture.
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const frames = [];
    let count = 0;
    for (let i = 0; i < 86; i++) {
      const img = new Image();
      img.onload = img.onerror = () => ++count === 86 && onLoaded();
      img.src = `/assets/turntable/frame-${String(i).padStart(2, '0')}.webp`;
      frames.push(img);
    }
    let shown = -1;
    let playing = true;
    let clock = 0;
    const draw = (f) => {
      if (f === shown || !frames[f]?.complete) return;
      shown = f;
      ctx.clearRect(0, 0, 360, 900);
      ctx.drawImage(frames[f], 0, 0, 360, 900);
      texture.needsUpdate = true;
    };
    return {
      texture,
      play: () => (playing = true),
      tick: (dt) => {
        if (!playing) return;
        clock += dt;
        draw(Math.floor(clock * FPS) % 86);
      },
      show: (f) => ((playing = false), draw(f)),
      dispose: () => texture.dispose(),
    };
  }, [onLoaded]);
}

export default function Character({ onLoaded, baseY = 0 }) {
  const src = useFrameSource(onLoaded);
  const group = useRef();
  const mesh = useRef();
  const mat = useRef();
  const geo = useMemo(() => new THREE.PlaneGeometry(WIDTH, HEIGHT).translate(0, HEIGHT / 2, 0), []);
  useEffect(() => () => (src.dispose(), geo.dispose()), [src, geo]);

  useFrame((state, dt) => {
    const st = useUniverse.getState();
    const t = st.intro.t;
    const cam = state.camera.position;
    const azimuth = Math.atan2(cam.x, cam.z); // 0 = camera in front, + = camera at +X (his left)
    if (group.current) group.current.rotation.y = azimuth; // always face the viewer (cylindrical billboard)
    if (st.inspect) {
      const f = Math.round((Math.min(Math.abs(azimuth), Math.PI) / Math.PI) * BACK_FRAME);
      src.show(f);
      if (mesh.current) mesh.current.scale.x = azimuth < 0 ? -1 : 1; // frames show the camera-at-+X side; mirror for -X
    } else {
      src.play();
      src.tick?.(dt);
      if (mesh.current) mesh.current.scale.x = 1;
    }
    // subtle breathing + reveal at the end of the intro
    const breathe = 1 + Math.sin(state.clock.elapsedTime * 1.7) * 0.0035;
    if (mesh.current) mesh.current.scale.y = breathe;
    if (mat.current) {
      const reveal = Math.min(1, Math.max(0, (t - 0.72) / 0.22));
      mat.current.opacity = reveal;
      mat.current.visible = reveal > 0.001;
    }
  });

  const onClick = (e) => {
    e.stopPropagation();
    const st = useUniverse.getState();
    if (!st.dragMoved && st.phase === 'world') st.setInspect(true);
  };

  return (
    <group ref={group} position-y={baseY}>
      <mesh
        ref={mesh}
        geometry={geo}
        renderOrder={10}
        onClick={onClick}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <meshBasicMaterial ref={mat} map={src.texture} transparent alphaTest={0.04} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
