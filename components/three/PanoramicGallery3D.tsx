'use client';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import Image from 'next/image';
import {
  galleryFilterTabs,
  getFilteredGalleryTiles,
  type GallerySection,
  type GalleryTile,
} from '@/lib/data/gallery';
import { getGlassCardTexture, getVideoOverlayTexture } from '@/lib/three/glassCardTexture';
import {
  createCardVideoMaterial,
  pauseCardVideos,
  requestCardVideo,
  syncCardVideos,
} from '@/lib/three/cardVideos';
import { useExperience } from '@/lib/store/experience';
import GestureBar from './GestureBar';
import VideoAvatar, { createAvatarControl, type AvatarControl } from './VideoAvatar';
import { gestureFor, zoneAt, type ClickZone, type ClipName } from '@/lib/three/avatarClips';
import { layoutFor, type Showcase } from '@/lib/three/showcase';
import GlassMonitor from './GlassMonitor';
import MonitorConsole from './MonitorConsole';
import CardDetailModal from './CardDetailModal';

function createCurvedScreenGeometry(
  radius: number,
  arcAngle: number,
  height: number,
  widthSegs = 20,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= widthSegs; i++) {
    const u = i / widthSegs;
    const theta = -arcAngle / 2 + u * arcAngle;
    const x = Math.sin(theta) * radius;
    const z = Math.cos(theta) * radius;
    const nx = -Math.sin(theta);
    const nz = -Math.cos(theta);

    positions.push(x, -height / 2, z);
    normals.push(nx, 0, nz);
    uvs.push(1 - u, 0);

    positions.push(x, height / 2, z);
    normals.push(nx, 0, nz);
    uvs.push(1 - u, 1);
  }

  for (let i = 0; i < widthSegs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/**
 * Clean matte dark floor + subtle sculpted dark stone mound that follows the
 * movable avatar smoothly beneath his shoes.
 */
function DarkStudioFloor({
  avatarPosRef,
}: {
  avatarPosRef: React.MutableRefObject<{ x: number; z: number }>;
}) {
  const moundRef = useRef<THREE.Group>(null);

  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.48, 2.35, 0.72, 64, 16, false);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const plateau = THREE.MathUtils.smoothstep(r, 0.45, 1.3);
      const angle = Math.atan2(z, x);
      const rock =
        Math.sin(angle * 5 + r * 3.1) * 0.075 +
        Math.cos(angle * 9 - r * 4.4) * 0.04 +
        Math.sin(x * 4.2 + z * 3.7) * 0.03;
      pos.setY(i, y + rock * plateau);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame((_, delta) => {
    if (!moundRef.current) return;
    const dt = Math.min(delta, 0.05);
    moundRef.current.position.x = THREE.MathUtils.damp(
      moundRef.current.position.x,
      avatarPosRef.current.x,
      7,
      dt,
    );
    moundRef.current.position.z = THREE.MathUtils.damp(
      moundRef.current.position.z,
      avatarPosRef.current.z,
      7,
      dt,
    );
  });

  return (
    <group>
      {/* Matte studio floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.18, 0]}>
        <circleGeometry args={[16, 64]} />
        <meshStandardMaterial color="#09090d" roughness={0.95} metalness={0.05} />
      </mesh>
      {/* Subtle architectural floor ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.17, 0]}>
        <ringGeometry args={[5.95, 6.0, 96]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.07} />
      </mesh>

      {/* Movable stone mound + contact shadow under the avatar */}
      <group ref={moundRef} position={[0, -1.82, 0]}>
        <mesh geometry={geo} receiveShadow castShadow>
          <meshStandardMaterial color="#1a1a22" roughness={0.92} metalness={0.08} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.37, 0]}>
          <circleGeometry args={[0.42, 32]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.55} />
        </mesh>
      </group>
    </group>
  );
}

/** `from` is the card's place on the wall, where the monitor flies out of. */
type SelectTile = (tile: GalleryTile, from: THREE.Vector3) => void;

/**
 * Translucent Frosted-Glass Curved 3D Card:
 * Uses true RGBA CanvasTexture (`transparent: true`, `depthWrite: false`) so
 * you get genuine transparent glassmorphism cards floating in a 360° circle!
 */
function CurvedGlassCard({
  tile,
  angle,
  y,
  geometry,
  yawRef,
  videoAllowed,
  onSelect,
  onHover,
}: {
  tile: GalleryTile;
  angle: number;
  y: number;
  yawRef: React.MutableRefObject<number>;
  geometry: THREE.BufferGeometry;
  videoAllowed: boolean;
  onSelect: SelectTile;
  onHover: (tile: GalleryTile | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const texture = useMemo(() => getGlassCardTexture(tile), [tile]);
  const meshRef = useRef<THREE.Mesh>(null);
  const [videoMaterial, setVideoMaterial] = useState<THREE.ShaderMaterial | null>(null);

  useEffect(() => () => videoMaterial?.dispose(), [videoMaterial]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Load and play the screen recording only while this panel is in view
    if (tile.cardVideo && videoAllowed) {
      const a = angle + yawRef.current;
      const camera = state.camera as THREE.PerspectiveCamera;
      const ahead = camera.position.z - Math.cos(a) * 6.15;
      const reach = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect * ahead;
      if (ahead > 0 && Math.abs(Math.sin(a) * 6.15 - camera.position.x) < reach + 1.6) {
        const { texture: clip, video } = requestCardVideo(tile.cardVideo);
        if (!videoMaterial && video.readyState >= 2) {
          setVideoMaterial(createCardVideoMaterial(clip, getVideoOverlayTexture(tile)));
        }
      }
    }
    const material = meshRef.current?.material;
    if (material instanceof THREE.ShaderMaterial) {
      material.uniforms.opacity.value = hovered ? 1 : 0.9;
    }

    const targetScale = hovered ? 0.95 : 1.0;
    const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8, delta);
    groupRef.current.scale.set(s, hovered ? 1.05 : 1.0, s);
  });

  return (
    <group ref={groupRef} position={[0, y, 0]} rotation={[0, angle, 0]}>
      <mesh
        ref={meshRef}
        geometry={geometry}
        renderOrder={2}
        onClick={(e) => {
          e.stopPropagation();
          geometry.computeBoundingBox();
          const centre = geometry.boundingBox!.getCenter(new THREE.Vector3());
          onSelect(tile, e.eventObject.localToWorld(centre));
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(tile);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(null);
          document.body.style.cursor = 'auto';
        }}
      >
        {videoMaterial ? (
          <primitive key="video" object={videoMaterial} attach="material" />
        ) : (
          <meshBasicMaterial
            key="image"
            map={texture}
            transparent
            opacity={hovered ? 0.98 : 0.84}
            depthWrite={false}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        )}
      </mesh>
    </group>
  );
}

function PanoramicScene({
  tiles,
  yawRef,
  targetYawRef,
  avatarPosRef,
  keysRef,
  autoSpin,
  playVideos,
  idleAvatar,
  playAvatar,
  controlRef,
  onAvatarReady,
  onGestureEnd,
  showRef,
  shownTile,
  onShowClosed,
  onShowDismiss,
  onShowDetails,
  onAvatarPointerDown,
  onAvatarClick,
  onSelect,
  onHover,
}: {
  tiles: GalleryTile[];
  yawRef: React.MutableRefObject<number>;
  targetYawRef: React.MutableRefObject<number>;
  avatarPosRef: React.MutableRefObject<{ x: number; z: number }>;
  keysRef: React.MutableRefObject<Record<string, boolean>>;
  autoSpin: boolean;
  playVideos: boolean;
  idleAvatar: boolean;
  playAvatar: boolean;
  controlRef: React.MutableRefObject<AvatarControl>;
  onAvatarReady: (ok: boolean) => void;
  onGestureEnd: () => void;
  showRef: React.MutableRefObject<Showcase | null>;
  shownTile: GalleryTile | null;
  onShowClosed: () => void;
  onShowDismiss: () => void;
  onShowDetails: () => void;
  onAvatarPointerDown: (clientX: number, clientY: number) => void;
  onAvatarClick: (x: number, y: number) => void;
  onSelect: SelectTile;
  onHover: (tile: GalleryTile | null) => void;
}) {
  const wallRef = useRef<THREE.Group>(null);
  const lookRef = useRef(new THREE.Vector3(0, 0.02, 0));

  const cols = 8;
  const rows = 3;
  const radius = 6.15;
  const arcPerCol = (Math.PI * 2) / cols;
  const panelArc = arcPerCol * 0.84;
  const panelHeight = 1.62;
  const rowYs = [-1.42, 0.48, 2.38];

  const screenGeo = useMemo(
    () => createCurvedScreenGeometry(radius, panelArc, panelHeight, 18),
    [radius, panelArc, panelHeight],
  );

  const panels = useMemo(() => {
    const safeTiles = tiles.length > 0 ? tiles : getFilteredGalleryTiles('all');
    const arr: { key: string; tile: GalleryTile; angle: number; y: number }[] = [];
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      const rowOffset = r === 1 ? arcPerCol * 0.5 : 0;
      for (let c = 0; c < cols; c++) {
        const tile = safeTiles[idx % safeTiles.length];
        arr.push({
          key: `r${r}-c${c}-${tile.id}`,
          tile,
          angle: c * arcPerCol + rowOffset,
          y: rowYs[r],
        });
        idx++;
      }
    }
    return arr;
  }, [tiles, arcPerCol]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (autoSpin) targetYawRef.current += dt * 0.14;
    yawRef.current = THREE.MathUtils.damp(yawRef.current, targetYawRef.current, 6, dt);
    if (wallRef.current) wallRef.current.rotation.y = yawRef.current;
    syncCardVideos(playVideos);

    // Frame the monitor and the avatar together while a card is open
    const show = showRef.current;
    if (show && show.phase !== 'close') {
      const { camera, look } = layoutFor(state.size.width / state.size.height);
      const cam = state.camera;
      cam.position.x = THREE.MathUtils.damp(cam.position.x, camera.x + state.pointer.x * 0.16, 3.2, dt);
      cam.position.y = THREE.MathUtils.damp(cam.position.y, camera.y + state.pointer.y * 0.08, 3.2, dt);
      cam.position.z = THREE.MathUtils.damp(cam.position.z, camera.z, 3.2, dt);
      lookRef.current.lerp(look, 1 - Math.exp(-3.2 * dt));
      cam.lookAt(lookRef.current);
      return;
    }

    // Gentle camera tracking toward avatar X + pointer tilt
    const desiredCamX = state.pointer.x * 0.3 + avatarPosRef.current.x * 0.22;
    const desiredCamY = 0.28 + state.pointer.y * 0.16;
    // Step closer during a gesture so his hands are easy to see
    const close = Boolean(controlRef.current.active) && state.size.width >= 640;
    const desiredCamZ = close ? 2.95 + avatarPosRef.current.z * 0.8 : 3.85;
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, desiredCamZ, 3, dt);
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, desiredCamX, 3.5, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, desiredCamY, 3.5, dt);
    lookRef.current.lerp(homeLook.set(avatarPosRef.current.x * 0.25, 0.02, 0), 1 - Math.exp(-6 * dt));
    state.camera.lookAt(lookRef.current);
  });

  // The render loop stops when the gallery is hidden, so pause from here
  useEffect(() => {
    if (!playVideos) pauseCardVideos();
    return pauseCardVideos;
  }, [playVideos]);

  return (
    <>
      <DarkStudioFloor avatarPosRef={avatarPosRef} />
      {shownTile && (
        <GlassMonitor
          showRef={showRef}
          tile={shownTile}
          onClosed={onShowClosed}
          onDismiss={onShowDismiss}
          onOpenDetails={onShowDetails}
        />
      )}
      <VideoAvatar
        controlRef={controlRef}
        showRef={showRef}
        avatarPosRef={avatarPosRef}
        keysRef={keysRef}
        idle={idleAvatar}
        playing={playAvatar}
        onAvatarPointerDown={onAvatarPointerDown}
        onAvatarClick={onAvatarClick}
        onReady={onAvatarReady}
        onGestureEnd={onGestureEnd}
      />
      <group ref={wallRef}>
        {panels.map((p) => (
          <CurvedGlassCard
            key={p.key}
            tile={p.tile}
            angle={p.angle}
            y={p.y}
            geometry={screenGeo}
            yawRef={yawRef}
            videoAllowed={!shownTile}
            onSelect={onSelect}
            onHover={onHover}
          />
        ))}
      </group>
    </>
  );
}

const homeLook = new THREE.Vector3();

/** Screen recording over a filmstrip card; loads and plays only while in view. */
function FilmstripClip({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

/**
 * Interactive 360° Curved Transparent Glassmorphism Card Studio:
 * - Card Filter Tabs: All · Projects · Skills · Achievements · Services
 * - Transparent frosted-glass 3D cards rotating around the room
 * - Noman on film: gestures on request, movable by dragging or WASD / arrows
 * - Clean dark studio lighting — zero post-processing/bloom/Matrix rain effects.
 */
export default function PanoramicGallery3D({
  onReplayIntro,
}: {
  onReplayIntro?: () => void;
}) {
  const tier = useExperience((s) => s.tier);
  const viewPref = useExperience((s) => s.viewPref);

  const yawRef = useRef(0);
  const targetYawRef = useRef(0);
  const avatarPosRef = useRef({ x: 0, z: 0 });
  const keysRef = useRef<Record<string, boolean>>({});
  const dragRef = useRef({
    active: false,
    mode: 'room' as 'room' | 'avatar',
    startX: 0,
    startY: 0,
    startYaw: 0,
    startAx: 0,
    startAz: 0,
    moved: false,
  });
  const sectionRef = useRef<HTMLElement>(null);
  const controlRef = useRef<AvatarControl>(createAvatarControl());

  const showRef = useRef<Showcase | null>(null);
  const [shownIndex, setShownIndex] = useState<number | null>(null);
  const [gesture, setGesture] = useState<ClipName>('relax');
  const [avatarReady, setAvatarReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeFilter, setActiveFilter] = useState<GallerySection>('all');
  const [autoSpin, setAutoSpin] = useState(true);
  const [hoveredTile, setHoveredTile] = useState<GalleryTile | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [visible, setVisible] = useState(true);
  const [videosOn, setVideosOn] = useState(true);

  const filteredTiles = useMemo(() => getFilteredGalleryTiles(activeFilter), [activeFilter]);
  const selectedTile =
    selectedIndex !== null && filteredTiles[selectedIndex] ? filteredTiles[selectedIndex] : null;
  const shownTile = shownIndex !== null ? (filteredTiles[shownIndex] ?? null) : null;
  const modalOpenRef = useRef(false);
  modalOpenRef.current = Boolean(selectedTile || shownTile);

  useEffect(() => {
    setMounted(true);
    // Optional shareable deep-link (?card=<id>) opens that glass card modal directly
    try {
      const q = new URLSearchParams(window.location.search).get('card');
      if (q) {
        const idx = getFilteredGalleryTiles('all').findIndex((t) => t.id === q);
        if (idx >= 0) {
          setSelectedIndex(idx);
          useExperience.getState().setSplashOpen(false);
        }
      }
    } catch {}
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpenRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        keysRef.current[e.code] = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (keysRef.current[e.code]) keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const handleGesture = useCallback((g: ClipName) => {
    controlRef.current.request = g;
    setGesture(g);
  }, []);
  const clicksRef = useRef<Partial<Record<ClickZone, number>>>({});
  const clickAvatar = (x: number, y: number) => {
    if (dragRef.current.moved) return;
    const zone = zoneAt(x, y);
    const clicks = clicksRef.current[zone] ?? 0;
    clicksRef.current[zone] = clicks + 1;
    handleGesture(gestureFor(zone, clicks));
  };
  const handleGestureEnd = useCallback(() => setGesture('relax'), []);

  const handleFilterChange = (tab: GallerySection) => {
    setActiveFilter(tab);
    setSelectedIndex(null);
    showRef.current = null;
    setShownIndex(null);
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const showWebGL = mounted && viewPref !== 'simple' && tier !== 'simple';

  const startAvatarDrag = (clientX: number, clientY: number) => {
    if (showRef.current) return;
    dragRef.current = {
      active: true,
      mode: 'avatar',
      startX: clientX,
      startY: clientY,
      startYaw: targetYawRef.current,
      startAx: avatarPosRef.current.x,
      startAz: avatarPosRef.current.z,
      moved: false,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    // The press landed on him, so it moves him instead of the room
    if (dragRef.current.active && dragRef.current.mode === 'avatar') return;
    dragRef.current = {
      active: true,
      mode: 'room',
      startX: e.clientX,
      startY: e.clientY,
      startYaw: targetYawRef.current,
      startAx: avatarPosRef.current.x,
      startAz: avatarPosRef.current.z,
      moved: false,
    };
    setAutoSpin(false);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragRef.current.moved = true;

    if (dragRef.current.mode === 'avatar') {
      avatarPosRef.current.x = THREE.MathUtils.clamp(dragRef.current.startAx + dx * 0.0085, -2.3, 2.3);
      avatarPosRef.current.z = THREE.MathUtils.clamp(dragRef.current.startAz + dy * 0.0085, -1.6, 1.45);
    } else if (!showRef.current) {
      targetYawRef.current = dragRef.current.startYaw + dx * 0.0065;
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    drag.active = false;
    // With a card on the monitor, swiping changes it and pulling up or down slides the page
    if (!showRef.current || e.type !== 'pointerup') return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 50) return;
    if (Math.abs(dx) > Math.abs(dy)) stepShow(dx < 0 ? 1 : -1);
    else scrollShow();
  };

  const handleSelectTile: SelectTile = (tile, from) => {
    if (dragRef.current.moved || showRef.current) return;
    const idx = Math.max(0, filteredTiles.findIndex((t) => t.id === tile.id));
    // Without him there is nobody to press the screen
    if (!avatarReady) return setSelectedIndex(idx);
    const control = controlRef.current;
    control.request = null;
    control.active = null;
    setGesture('relax');
    setHoveredTile(null);
    showRef.current = {
      tile,
      phase: 'fly',
      t: 0,
      from: { position: from.clone(), yaw: Math.atan2(-from.x, -from.z) },
      take: 0,
      dir: 1,
      pressed: false,
      scroll: false,
      hand: null,
      finger: new THREE.Vector3(),
      contact: 0,
      pan: 0,
    };
    setShownIndex(idx);
  };

  const closeShow = useCallback(() => {
    const show = showRef.current;
    if (show && show.phase !== 'close') Object.assign(show, { phase: 'close', t: 0 });
  }, []);
  const stepShow = useCallback(
    (by: 1 | -1) => {
      const show = showRef.current;
      if (!show || show.phase === 'close' || show.phase === 'fly') return;
      // He swipes the glass to bring up the next one
      Object.assign(show, { phase: 'tap', t: 0, take: show.take + 1, dir: by, pressed: false, scroll: false });
      setShownIndex((i) => (i === null ? i : (i + by + filteredTiles.length) % filteredTiles.length));
    },
    [filteredTiles.length],
  );
  const prevShow = useCallback(() => stepShow(-1), [stepShow]);
  const nextShow = useCallback(() => stepShow(1), [stepShow]);
  const scrollShow = useCallback(() => {
    if (showRef.current) showRef.current.scroll = true;
  }, []);
  const endShow = useCallback(() => {
    showRef.current = null;
    setShownIndex(null);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="gallery"
      aria-label="360 Degree Interactive Glassmorphism Studio"
      className="relative w-full scroll-mt-[76px] bg-[#08080c] border-b border-white/[0.08]"
    >
      {showWebGL ? (
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className="relative w-full h-[calc(100svh-76px)] min-h-[300px] sm:min-h-[310px] max-h-[940px] select-none overflow-hidden cursor-grab active:cursor-grabbing"
        >
          {/* Top-Left Compact Glass Identity Badge (Semantic H1 for SEO) */}
          <div className="pointer-events-none max-[1179px]:sr-only absolute top-5 left-5 z-20 rounded-2xl bg-[#09090d]/85 border border-white/[0.14] backdrop-blur-xl px-4 py-2.5">
            <span className="text-[9px] uppercase tracking-[0.26em] text-zinc-400 font-medium">
              Mohd Noman Qadri · 3D Studio
            </span>
            <h1 className="mt-0.5 text-base lg:text-lg font-semibold tracking-tight text-white leading-tight">
              Full-Stack, Flutter &amp;{' '}
              <span className="font-serif italic font-normal text-[#d8b48a]">3D Engineer</span>
            </h1>
          </div>

          {/* Top-Center Glassmorphism Card Filter Bar: All · Projects · Skills · Achievements · Services */}
          <div
            className={`absolute top-3 lg:top-5 left-1/2 -translate-x-1/2 z-30 max-w-[94vw] overflow-x-auto [scrollbar-width:none] rounded-full ${shownTile ? 'max-md:hidden [@media(max-height:520px)]:hidden' : ''}`}
          >
            <div
              role="tablist"
              aria-label="Filter 3D cards by category"
              className="inline-flex items-center gap-1 p-1.5 rounded-full bg-white/[0.06] border border-white/[0.15] backdrop-blur-2xl shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
            >
              {galleryFilterTabs.map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleFilterChange(tab.id)}
                    className={`px-3.5 py-2.5 lg:py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-black shadow-sm'
                        : 'text-zinc-300 hover:text-white hover:bg-white/[0.08]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hovered Card Frosted-Glass Pill */}
          {hoveredTile && !selectedTile && (
            <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-[#09090d]/85 border border-white/20 backdrop-blur-xl flex items-center gap-2.5 shadow-xl">
              <span className="text-[10px] uppercase tracking-wider text-[#d8b48a] font-semibold">
                {hoveredTile.badge}
              </span>
              <span className="text-xs font-semibold text-white">{hoveredTile.title}</span>
              <span className="text-[11px] text-zinc-400 hidden sm:inline">
                · Click to view details →
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setVideosOn((on) => !on)}
            className="sr-only focus:not-sr-only focus:absolute! focus:bottom-5 focus:right-5 z-20 rounded-full border border-white/20 bg-[#09090d]/85 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:text-white hover:border-white/40 cursor-pointer"
          >
            {videosOn ? 'Pause videos' : 'Play videos'}
          </button>

          {shownTile && (
            <MonitorConsole
              tile={shownTile}
              index={shownIndex ?? 0}
              total={filteredTiles.length}
              active={!selectedTile}
              onPrev={prevShow}
              onNext={nextShow}
              onScroll={scrollShow}
              onDetails={() => setSelectedIndex(shownIndex)}
              onClose={closeShow}
            />
          )}

          {avatarReady && !shownTile && <GestureBar gesture={gesture} onGesture={handleGesture} />}

          {/* 3D Canvas */}
          <Canvas
            dpr={[1, 1.75]}
            frameloop={!visible ? 'never' : selectedTile ? 'demand' : 'always'}
            camera={{ position: [0, 0.28, 3.85], fov: 56, near: 0.1, far: 45 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <color attach="background" args={['#08080c']} />
            <fog attach="fog" args={['#08080c', 8.0, 17]} />

            <ambientLight intensity={0.75} />
            <directionalLight position={[3, 6, 4]} intensity={1.15} color="#fff7ed" />
            <directionalLight position={[-4, 3, -2]} intensity={0.5} color="#cbd5e1" />

            <PanoramicScene
              tiles={filteredTiles}
              yawRef={yawRef}
              targetYawRef={targetYawRef}
              avatarPosRef={avatarPosRef}
              keysRef={keysRef}
              controlRef={controlRef}
              onAvatarReady={setAvatarReady}
              onGestureEnd={handleGestureEnd}
              showRef={showRef}
              shownTile={shownTile}
              onShowClosed={endShow}
              onShowDismiss={() => {
                if (!dragRef.current.moved) closeShow();
              }}
              onShowDetails={() => {
                if (!dragRef.current.moved) setSelectedIndex(shownIndex);
              }}
              autoSpin={autoSpin && !selectedTile && !shownTile}
              playVideos={videosOn && visible && !selectedTile}
              idleAvatar={videosOn}
              playAvatar={visible && !selectedTile}
              onAvatarPointerDown={startAvatarDrag}
              onAvatarClick={clickAvatar}
              onSelect={handleSelectTile}
              onHover={setHoveredTile}
            />
          </Canvas>
        </div>
      ) : (
        /* Clean Glassmorphism Filmstrip Fallback (Mobile / Simple View) */
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="mb-6">
            <span className="text-[11px] uppercase tracking-[0.24em] text-zinc-500 font-medium">
              Mohd Noman Qadri
            </span>
            <h1 className="mt-2 text-3xl sm:text-5xl font-semibold tracking-tight text-white">
              Full-Stack, Flutter &amp;{' '}
              <span className="font-serif italic font-normal text-[#d8b48a]">3D Engineer.</span>
            </h1>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {galleryFilterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleFilterChange(tab.id)}
                className={`px-3.5 py-2.5 lg:py-1.5 rounded-full text-xs font-medium border backdrop-blur-md ${
                  activeFilter === tab.id
                    ? 'bg-white text-black border-white'
                    : 'bg-white/[0.04] text-zinc-300 border-white/15'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
            {filteredTiles.slice(0, 12).map((tile, idx) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className="snap-start flex-shrink-0 w-72 text-left rounded-2xl overflow-hidden bg-white/[0.05] border border-white/[0.12] backdrop-blur-xl hover:border-white/25 transition-colors cursor-pointer"
              >
                {tile.texture && (
                  <div className="relative aspect-[16/10] w-full">
                    <Image
                      src={tile.texture}
                      alt={tile.title}
                      fill
                      sizes="288px"
                      className="object-cover"
                    />
                    {tile.cardVideo && <FilmstripClip src={tile.cardVideo} />}
                  </div>
                )}
                <div className="p-4">
                  <span className="text-[10px] uppercase tracking-wider text-[#d8b48a]">
                    {tile.badge}
                  </span>
                  <p className="text-sm font-medium text-white mt-1">{tile.title}</p>
                  <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2">{tile.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* SaaS Glassmorphism Card Detail Modal */}
      <CardDetailModal
        tile={selectedTile}
        index={selectedIndex ?? 0}
        total={filteredTiles.length}
        onClose={() => setSelectedIndex(null)}
        onPrev={() =>
          setSelectedIndex((i) =>
            i === null ? 0 : (i - 1 + filteredTiles.length) % filteredTiles.length,
          )
        }
        onNext={() =>
          setSelectedIndex((i) => (i === null ? 0 : (i + 1) % filteredTiles.length))
        }
      />
    </section>
  );
}
