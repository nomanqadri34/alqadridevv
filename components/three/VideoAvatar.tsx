'use client';

import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ClipLibrary, createAvatarMaterial, fingertipAt, PRESS_AT, type ClipName } from '@/lib/three/avatarClips';
import { layoutFor, type Showcase } from '@/lib/three/showcase';

const FLOOR_Y = -1.46;
/** Size of the 800x1280 footage in the scene; he stands about 2.2 units tall. */
const HEIGHT = 2.32;
const WIDTH = (HEIGHT * 800) / 1280;
/** Share of the picture below the soles of his shoes. */
const BELOW_FEET = 0.024;
const CROSSFADE = 0.26;
const { damp, clamp } = THREE.MathUtils;

/** Shared, mutable link between the page controls and the render loop. */
export interface AvatarControl {
  /** Clip asked for by a button; taken by the next frame. */
  request: ClipName | null;
  /** Gesture being performed, or null while he stands relaxed. */
  active: ClipName | null;
}

export const createAvatarControl = (): AvatarControl => ({ request: null, active: null });

/**
 * Noman on film, standing in the 3D room. He performs one clip at a time and
 * cross-fades back to standing still.
 */
export default function VideoAvatar({
  controlRef,
  showRef,
  keysRef,
  avatarPosRef,
  idle,
  playing,
  onAvatarPointerDown,
  onAvatarClick,
  onReady,
  onGestureEnd,
}: {
  controlRef: React.MutableRefObject<AvatarControl>;
  showRef: React.MutableRefObject<Showcase | null>;
  keysRef: React.MutableRefObject<Record<string, boolean>>;
  avatarPosRef: React.MutableRefObject<{ x: number; z: number }>;
  /** False freezes him between gestures ("Pause videos"). */
  idle: boolean;
  /** False while the gallery is hidden or covered. */
  playing: boolean;
  onAvatarPointerDown: (clientX: number, clientY: number) => void;
  /** Where he was clicked, 0..1 from the bottom left of his outline. */
  onAvatarClick: (x: number, y: number) => void;
  onReady: (ok: boolean) => void;
  onGestureEnd: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const [stage, setStage] = useState<{ library: ClipLibrary; material: THREE.ShaderMaterial } | null>(null);
  const now = useRef({
    clip: 'relax' as ClipName,
    /** Wanted next, but possibly still loading. */
    next: null as ClipName | null,
    blend: 1,
    reveal: 0,
    take: -1,
    show: null as Showcase | null,
    /** He has presented this screen already. */
    shown: false,
  });
  const tipRef = useRef({ x: 0, y: 0, contact: 0, pan: 0 });
  const hoverRef = useRef(false);
  const figureRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    let alive = true;
    const library = new ClipLibrary();
    const material = createAvatarMaterial();
    const relax = library.get('relax');
    relax.loaded
      .then(async () => {
        if (!alive) return;
        material.uniforms.current.value = relax.texture;
        material.uniforms.previous.value = relax.texture;
        setStage({ library, material });
        onReady(true);
        // The rest arrive quietly, in the order they are likely to be needed
        for (const name of ['touch', 'scroll', 'present', 'swipe', 'slide'] as ClipName[]) {
          if (!alive) return;
          await library.get(name).loaded.catch(() => {});
        }
      })
      .catch((err) => {
        console.error('Avatar video failed to load', err);
        if (alive) onReady(false);
      });
    return () => {
      alive = false;
      library.dispose();
      material.dispose();
      document.body.style.cursor = 'auto';
    };
  }, [onReady]);

  // The render loop stops when the gallery is hidden, so pause from here
  useEffect(() => {
    if (!playing) stage?.library.pauseAll();
  }, [playing, stage]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    const material = materialRef.current;
    if (!group || !material || !stage) return;
    const dt = Math.min(delta, 0.05);
    const { library } = stage;
    const c = controlRef.current;
    const n = now.current;
    const pos = avatarPosRef.current;
    const keys = keysRef.current;
    const show = showRef.current;
    const layout = show ? layoutFor(state.size.width / state.size.height) : null;

    // Where he stands: beside the monitor while a card is open. He was filmed
    // standing, so he fades to the new spot instead of sliding across the floor.
    let hidden = false;
    if (n.show && (!show || show.phase === 'close')) {
      n.show = null;
      n.next = 'relax';
      pos.x = 0;
      pos.z = 0;
    } else if (show && show.phase !== 'close' && n.show !== show) {
      n.show = show;
      n.shown = false;
      n.take = -1;
    }
    if (show && layout && show.phase !== 'close') {
      pos.x = layout.avatar.x;
      pos.z = layout.avatar.z;
    } else {
      const vx = Number(Boolean(keys.ArrowRight || keys.KeyD)) - Number(Boolean(keys.ArrowLeft || keys.KeyA));
      const vz = Number(Boolean(keys.ArrowDown || keys.KeyS)) - Number(Boolean(keys.ArrowUp || keys.KeyW));
      if (vx || vz) {
        const step = (1.6 * dt) / Math.hypot(vx, vz);
        pos.x = clamp(pos.x + vx * step, -2.3, 2.3);
        pos.z = clamp(pos.z + vz * step, -1.6, 1.45);
      }
    }
    if (!layout) {
      // Never let him be dragged out of a narrow screen
      const edge = (3.85 - pos.z) * 0.53 * (state.size.width / state.size.height) - 0.4;
      pos.x = clamp(pos.x, -Math.max(0.05, edge), Math.max(0.05, edge));
    }
    if (Math.hypot(pos.x - group.position.x, pos.z - group.position.z) > 0.6) {
      hidden = true;
      if (n.reveal <= 0.01) group.position.set(pos.x, FLOOR_Y, pos.z);
    } else {
      group.position.x = damp(group.position.x, pos.x, 9, dt);
      group.position.z = damp(group.position.z, pos.z, 9, dt);
    }
    n.reveal = clamp(n.reveal + (hidden ? -dt / 0.2 : dt / 0.5), 0, 1);
    group.rotation.y = Math.atan2(state.camera.position.x - group.position.x, state.camera.position.z - group.position.z);
    group.updateMatrixWorld();

    // What he does: touch the glass and slide the page, then present it; swipe for another card
    if (show && show.phase !== 'close') {
      c.request = null;
      if (show.take !== n.take && !hidden) {
        n.take = show.take;
        n.next = show.take === 0 ? 'touch' : show.dir > 0 ? 'swipe' : 'slide';
        show.scroll = false;
      } else if (show.scroll && show.phase === 'on' && !n.next && n.clip !== 'scroll') {
        show.scroll = false;
        n.next = 'scroll';
      }
    } else if (c.request) {
      n.next = c.request;
      c.active = c.request === 'relax' ? null : c.request;
      c.request = null;
    }

    const clip = library.get(n.clip);
    const ending = !clip.video.loop && clip.video.duration > 0 && clip.video.currentTime >= clip.video.duration - CROSSFADE;
    if (ending && !n.next) {
      if (n.show && n.clip === 'touch') n.next = 'scroll';
      // On phones the screen is above him, so he welcomes the visitor to it instead
      else if (n.show && n.clip === 'scroll' && show?.take === 0 && !n.shown) {
        n.shown = true;
        n.next = layout?.stacked ? 'welcome' : 'present';
      }
      else n.next = 'relax';
    }

    if (n.next) {
      const wanted = library.get(n.next);
      if (wanted.video.readyState >= 2) {
        if (n.next !== n.clip) {
          material.uniforms.previous.value = clip.texture;
          material.uniforms.current.value = wanted.texture;
          n.blend = 0;
        }
        if (n.next !== 'relax') wanted.video.currentTime = 0;
        else if (c.active) {
          c.active = null;
          onGestureEnd();
        }
        n.clip = n.next;
        n.next = null;
      }
    }

    n.blend = Math.min(1, n.blend + dt / CROSSFADE);
    material.uniforms.blend.value = n.blend;
    material.uniforms.reveal.value = n.reveal;
    // His outline lights up under the mouse, as a cue that he can be clicked
    const { hover } = material.uniforms;
    hover.value = damp(hover.value, hoverRef.current && !show ? 1 : 0, 9, dt);

    const { video } = library.get(n.clip);
    const run = playing && (idle || n.clip !== 'relax');
    if (run && video.paused && !video.ended) video.play().catch(() => {});
    else if (!run && !video.paused) video.pause();
    if (n.blend >= 1) {
      for (const name of ['relax', 'touch', 'scroll', 'present', 'welcome', 'swipe', 'slide'] as ClipName[]) {
        if (name !== n.clip && library.has(name)) library.get(name).video.pause();
      }
    }

    if (show && show.phase === 'tap') {
      const at = PRESS_AT[n.clip];
      if (at !== undefined && n.take === show.take && !n.next && video.currentTime >= at) show.pressed = true;
    }

    if (show) {
      const tip = tipRef.current;
      const on = fingertipAt(n.clip, video.currentTime, tip);
      // The glass follows his hand until he lifts it
      const lifted = tip.contact <= 0 && video.currentTime > (PRESS_AT.touch ?? 0);
      show.hand = on && !lifted ? (n.clip as 'touch' | 'scroll') : null;
      show.contact = on ? tip.contact : 0;
      if (on) {
        show.pan = tip.pan;
        show.finger
          .set((tip.x / 800 - 0.5) * WIDTH, HEIGHT * (1 - BELOW_FEET - tip.y / 1280), 0)
          .applyMatrix4(group.matrixWorld);
      }
    }
    // While he presents the screen, his fingertips rest behind its edge
    if (figureRef.current) figureRef.current.renderOrder = n.show && n.clip === 'present' ? 4.5 : 8;
  });

  if (!stage) return null;
  return (
    <group ref={groupRef} position={[0, FLOOR_Y, 0]}>
      <mesh ref={figureRef} position={[0, HEIGHT * (0.5 - BELOW_FEET), 0]} renderOrder={8} raycast={() => null}>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        <primitive ref={materialRef} object={stage.material} attach="material" />
      </mesh>
      <mesh
        position={[0, 1.1, 0]}
        onPointerDown={(e) => {
          e.stopPropagation();
          onAvatarPointerDown(e.clientX, e.clientY);
        }}
        onClick={(e) => {
          if (showRef.current || !e.uv) return;
          e.stopPropagation();
          onAvatarClick(e.uv.x, e.uv.y);
        }}
        onPointerOver={(e) => {
          if (showRef.current) return;
          e.stopPropagation();
          hoverRef.current = true;
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          hoverRef.current = false;
          document.body.style.cursor = 'auto';
        }}
      >
        <planeGeometry args={[0.62, 2.2]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
    </group>
  );
}
