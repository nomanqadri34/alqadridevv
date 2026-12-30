'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { galleryTiles, type GalleryTile } from '@/lib/data/gallery';
import { useExperience } from '@/lib/store/experience';

const SPLASH_DURATION_SEC = 10;
const BIG_CIRCLE_START_SEC = 8.4;

function createArcTileGeometry(
  innerR: number,
  outerR: number,
  arcAngle: number,
  segments = 16,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const theta = -arcAngle / 2 + t * arcAngle;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    positions.push(innerR * cos, innerR * sin, 0);
    normals.push(0, 0, 1);
    uvs.push(1 - t, 0);

    positions.push(outerR * cos, outerR * sin, 0);
    normals.push(0, 0, 1);
    uvs.push(1 - t, 1);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, b, b, c, d);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function useSplashTextures(tiles: GalleryTile[]) {
  const [map, setMap] = useState<Record<string, THREE.Texture>>({});

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const created: THREE.Texture[] = [];
    let cancelled = false;

    const unique = Array.from(
      new Set(tiles.map((t) => t.texture).filter((u): u is string => Boolean(u))),
    );
    unique.forEach((url) => {
      loader.load(url, (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.needsUpdate = true;
        created.push(tex);
        setMap((prev) => ({ ...prev, [url]: tex }));
      });
    });

    return () => {
      cancelled = true;
      created.forEach((t) => t.dispose());
    };
  }, [tiles]);

  return map;
}

function ArcTile({
  texture,
  targetAngle,
  revealOrder,
  geometry,
  zOffset,
  elapsedRef,
}: {
  texture?: THREE.Texture;
  targetAngle: number;
  revealOrder: number;
  geometry: THREE.BufferGeometry;
  zOffset: number;
  elapsedRef: React.MutableRefObject<number>;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(() => {
    const t = elapsedRef.current;
    const start = 0.05 + revealOrder * 1.1;
    const p = THREE.MathUtils.clamp((t - start) / 0.55, 0, 1);
    const eased = 1 - Math.pow(1 - p, 3);

    if (meshRef.current) {
      meshRef.current.rotation.z = targetAngle - (1 - eased) * 0.42;
      const s = 0.72 + eased * 0.28;
      meshRef.current.scale.set(s, s, 1);
      meshRef.current.position.z = zOffset - (1 - eased) * 0.9;
    }
    if (matRef.current) {
      // Translucent glass feel on the moving circular cards
      matRef.current.opacity = eased * 0.88;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} position={[0, 0, zOffset]}>
      <meshBasicMaterial
        ref={matRef}
        map={texture ?? null}
        color={texture ? '#e6e6ec' : '#18181f'}
        transparent
        opacity={0}
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/**
 * 3D Arc-Opening Circle -> Moving Circular Cards -> Big Circle Portal Expand:
 * - 0.0s .. 1.65s: Cards sweep open along the circular arc.
 * - 1.65s .. 8.4s: Concentric circles move/rotate smoothly around the center.
 * - 8.4s .. 10.0s: Circle expands BIG (scale 1 -> 2.8, z forward) opening into the 3D card studio.
 */
function ArcPortalRings({
  elapsedRef,
  exitingRef,
}: {
  elapsedRef: React.MutableRefObject<number>;
  exitingRef: React.MutableRefObject<boolean>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Group>(null);
  const outerRef = useRef<THREE.Group>(null);
  const expandRef = useRef(0);

  const imageTiles = useMemo(() => galleryTiles.filter((t) => Boolean(t.texture)), []);
  const texMap = useSplashTextures(imageTiles);

  const outerCount = 14;
  const innerCount = 12;

  const outerGeo = useMemo(
    () => createArcTileGeometry(3.02, 3.92, (Math.PI * 2) / outerCount - 0.048, 16),
    [],
  );
  const innerGeo = useMemo(
    () => createArcTileGeometry(2.24, 2.9, (Math.PI * 2) / innerCount - 0.058, 16),
    [],
  );

  const outerTiles = useMemo(
    () => Array.from({ length: outerCount }, (_, i) => imageTiles[i % imageTiles.length]),
    [imageTiles],
  );
  const innerTiles = useMemo(
    () => Array.from({ length: innerCount }, (_, i) => imageTiles[(i + 5) % imageTiles.length]),
    [imageTiles],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;

    if (outerRef.current) outerRef.current.rotation.z -= dt * 0.16;
    if (innerRef.current) innerRef.current.rotation.z += dt * 0.22;

    // Big circle expansion phase before opening into the 3D card room
    if (exitingRef.current || elapsedRef.current >= BIG_CIRCLE_START_SEC) {
      expandRef.current = Math.min(1, expandRef.current + dt * 0.72);
    }
    const ex = expandRef.current * expandRef.current * (3 - 2 * expandRef.current);

    if (rootRef.current) {
      const tx = -state.pointer.y * 0.12 * (1 - ex);
      const ty = state.pointer.x * 0.15 * (1 - ex);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, tx, 4, dt);
      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, ty, 4, dt);
      // Circle grows BIG and sweeps past the camera like opening a portal
      rootRef.current.position.z = ex * 6.5;
      const scale = 1 + ex * 1.75;
      rootRef.current.scale.set(scale, scale, 1);
    }
  });

  return (
    <group ref={rootRef}>
      <mesh position={[0, 0, -0.05]}>
        <ringGeometry args={[2.14, 2.165, 96]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.14} />
      </mesh>
      <mesh position={[0, 0, -0.1]}>
        <ringGeometry args={[3.98, 4.005, 96]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.1} />
      </mesh>

      <group ref={innerRef}>
        {innerTiles.map((tile, i) => (
          <ArcTile
            key={`in-${i}-${tile.id}`}
            texture={tile.texture ? texMap[tile.texture] : undefined}
            targetAngle={(i / innerCount) * Math.PI * 2}
            revealOrder={i / innerCount}
            geometry={innerGeo}
            zOffset={0.12}
            elapsedRef={elapsedRef}
          />
        ))}
      </group>

      <group ref={outerRef}>
        {outerTiles.map((tile, i) => (
          <ArcTile
            key={`out-${i}-${tile.id}`}
            texture={tile.texture ? texMap[tile.texture] : undefined}
            targetAngle={(i / outerCount) * Math.PI * 2}
            revealOrder={i / outerCount}
            geometry={outerGeo}
            zOffset={-0.14}
            elapsedRef={elapsedRef}
          />
        ))}
      </group>
    </group>
  );
}

/**
 * Separate Full-Screen Dark Welcome Splash (NO navbar shown):
 * - Opens automatically at inset-0 (100% full screen).
 * - Moving circular cards unfurl -> spin -> circle expands big -> fades into 3D card studio.
 * - Shows "BUILD · DEBUG · DELIVER" right below center inside the aperture.
 */
export default function WelcomeSplash3D({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const tier = useExperience((s) => s.tier);
  const viewPref = useExperience((s) => s.viewPref);

  const elapsedRef = useRef(0);
  const exitingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [expanding, setExpanding] = useState(false);
  const [fading, setFading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(SPLASH_DURATION_SEC);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!open) return;
    elapsedRef.current = 0;
    exitingRef.current = false;
    setExpanding(false);
    setFading(false);
    setSecondsLeft(SPLASH_DURATION_SEC);
    setProgress(0);

    const startTime = performance.now();
    const tick = setInterval(() => {
      const sec = (performance.now() - startTime) / 1000;
      setSecondsLeft(Math.max(0, Math.ceil(SPLASH_DURATION_SEC - sec)));
      setProgress(Math.min(100, (sec / SPLASH_DURATION_SEC) * 100));

      if (sec >= BIG_CIRCLE_START_SEC && !exitingRef.current) {
        exitingRef.current = true;
        setExpanding(true);
      }
      if (sec >= 9.35) {
        setFading(true);
      }
      if (sec >= SPLASH_DURATION_SEC) {
        clearInterval(tick);
        onCloseRef.current();
      }
    }, 50);

    return () => clearInterval(tick);
  }, [open]);

  const handleSkip = () => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setExpanding(true);
    setTimeout(() => setFading(true), 320);
    setTimeout(() => onCloseRef.current(), 850);
  };

  if (!open || viewPref === 'simple' || tier === 'simple') return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome splash screen"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#08080a] transition-opacity duration-700 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle dark radial studio vignette — zero neon/bloom/particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(44, 34, 26, 0.34) 0%, rgba(10, 10, 13, 0.94) 50%, #08080a 80%)',
        }}
      />

      {/* Full-viewport 3D Moving Circular Cards (entire ring fits cleanly without clipping) */}
      <div className="absolute inset-0 z-10">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, 10.8], fov: 48, near: 0.1, far: 50 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ArcPortalRings elapsedRef={elapsedRef} exitingRef={exitingRef} />
        </Canvas>
      </div>

      {/* Subtle Side Captions */}
      <div className="pointer-events-none hidden xl:flex absolute left-10 top-1/2 -translate-y-1/2 z-20 flex-col gap-1.5 max-w-[175px] text-[11px] leading-relaxed text-zinc-400">
        <span className="text-zinc-200 font-medium tracking-wide uppercase text-[10px]">
          Selected Craft
        </span>
        <p>Full-stack web apps, Flutter logistics, 3D web spaces &amp; AI/RAG systems.</p>
      </div>

      <div className="pointer-events-none hidden xl:flex absolute right-10 top-1/2 -translate-y-1/2 z-20 flex-col gap-1.5 max-w-[175px] text-right text-[11px] leading-relaxed text-zinc-400">
        <span className="text-zinc-200 font-medium tracking-wide uppercase text-[10px]">
          New Delhi · Worldwide
        </span>
        <p>17+ shipped builds · Published IJSAT researcher (IF 9.88).</p>
      </div>

      {/* Centered Editorial Copy + BUILD · DEBUG · DELIVER below center */}
      <div
        className={`relative z-20 pointer-events-none flex flex-col items-center text-center px-4 max-w-[270px] sm:max-w-[320px] transition-all duration-1000 ${
          expanding ? 'scale-125 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-zinc-400 mb-2">
          Mohd Noman Qadri
        </span>
        <p className="text-2xl sm:text-3xl font-medium tracking-tight text-white leading-[1.14]">
          I&apos;m <span className="font-serif italic font-normal text-zinc-100">Noman.</span>
          <br />
          A <span className="font-serif italic font-normal text-[#d8b48a]">full-stack &amp; 3D</span>
          <br />
          developer.
        </p>

        {/* BUILD · DEBUG · DELIVER centered cleanly on one line below the headline */}
        <div className="mt-3.5 pt-2.5 border-t border-white/15 px-3 flex items-center justify-center">
          <span className="font-brand text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d8b48a] whitespace-nowrap">
            BUILD · DEBUG · DELIVER
          </span>
        </div>
      </div>

      {/* Bottom Progress Hairline + Skip (No Navbar!) */}
      <div
        className={`absolute bottom-6 inset-x-6 z-30 flex flex-col items-center gap-2.5 transition-opacity duration-500 ${
          expanding ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="w-52 sm:w-64 h-[2px] bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#d8b48a] transition-all duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center gap-3 text-[11px] text-zinc-400">
          <span>Opening 3D cards in {secondsLeft}s</span>
          <span>·</span>
          <button
            type="button"
            onClick={handleSkip}
            className="px-3 py-0.5 rounded-full bg-white/[0.08] hover:bg-white text-zinc-200 hover:text-black border border-white/15 transition-colors cursor-pointer"
          >
            Enter Now &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}
