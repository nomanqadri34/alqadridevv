'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { GalleryTile } from '@/lib/data/gallery';
import { requestCardVideo } from '@/lib/three/cardVideos';
import { getGlassCardTexture } from '@/lib/three/glassCardTexture';
import { layoutFor, onGlass, SCREEN_RADIUS, type Showcase } from '@/lib/three/showcase';

const FLOOR_Y = -1.45;
const CARD_HEIGHT = 1.62;
const FLY = 0.95;
/** Opens anyway if his clip is still loading. */
const TAP_LIMIT = 3.5;
/** Seconds for one full turn of the monitor. */
const SPIN = 1.15;
const { clamp, lerp, damp } = THREE.MathUtils;
const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const easeOut = (x: number) => 1 - (1 - x) ** 3;

/** A sheet of curved glass, edges towards the viewer. */
function sheet(w: number, h: number, depth: number) {
  const cols = 40;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= cols; i++) {
    for (const v of [0, 1]) {
      pos.push(...onGlass(i / cols, v, w, h, depth).toArray());
      uv.push(i / cols, v);
    }
    if (i < cols) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Metal edge that gives the glass its thickness, with rounded corners. */
function edgeBand(w: number, h: number, radius: number, depth: number) {
  const outline: [number, number][] = [];
  const corners: [number, number, number][] = [
    [w - radius, h - radius, 0],
    [radius, h - radius, Math.PI / 2],
    [radius, radius, Math.PI],
    [w - radius, radius, Math.PI * 1.5],
  ];
  corners.forEach(([cx, cy, start], c) => {
    for (let i = 0; i <= 8; i++) {
      const a = start + (i / 8) * (Math.PI / 2);
      outline.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
    }
    // Extra points along the straight runs so they follow the curve
    const [nx, ny, ns] = corners[(c + 1) % 4];
    const [lx, ly] = outline[outline.length - 1];
    const tx = nx + Math.cos(ns) * radius;
    const ty = ny + Math.sin(ns) * radius;
    for (let i = 1; i < 24; i++) outline.push([lerp(lx, tx, i / 24), lerp(ly, ty, i / 24)]);
  });
  const pos: number[] = [];
  const idx: number[] = [];
  const n = outline.length;
  outline.forEach(([x, y], i) => {
    pos.push(...onGlass(x / w, y / h, w, h, -0.008).toArray(), ...onGlass(x / w, y / h, w, h, depth).toArray());
    const a = i * 2;
    const b = ((i + 1) % n) * 2;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const roundedBox = /* glsl */ `
  float box(vec2 p, vec2 half_, float r) {
    vec2 q = abs(p) - half_ + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
`;

const screenShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec2 size;
  uniform float mapAspect;
  uniform float hasMap;
  uniform float standby;
  uniform float power;
  uniform float ripple;
  uniform float time;
  uniform float opacity;
  uniform float zoom;
  uniform float pan;
  uniform vec2 finger;
  uniform float contact;
  uniform float veil;
  uniform vec2 trail;
  uniform vec2 touch;
  uniform vec3 accent;
  varying vec2 vUv;
  ${roundedBox}
  void main() {
    vec2 p = (vUv - 0.5) * size;
    float shape = box(p, size * 0.5 - 0.004, 0.075);
    float inside = 1.0 - smoothstep(-0.004, 0.002, shape);
    if (inside < 0.01) discard;

    // Idle glass
    vec3 glass = mix(vec3(0.022, 0.024, 0.034), vec3(0.075, 0.078, 0.1), smoothstep(0.1, 1.0, vUv.y));
    float bezel = smoothstep(-0.035, -0.031, shape);

    // Picture, fitted inside the bezel without cropping
    vec2 area = size - 0.066;
    float areaAspect = area.x / area.y;
    vec2 fit = mapAspect > areaAspect ? vec2(1.0, areaAspect / mapAspect) : vec2(mapAspect / areaAspect, 1.0);
    vec2 muv = p / (area * fit) + 0.5;
    // Zoomed in while he scrolls, so the page has somewhere to move
    float scale = 1.0 + zoom * 0.5;
    muv = (muv - 0.5) / scale + 0.5;
    muv.y += (0.5 - 0.5 / scale) * (1.0 - 2.0 * pan);
    float inMap = step(0.0, muv.x) * step(muv.x, 1.0) * step(0.0, muv.y) * step(muv.y, 1.0);
    vec4 tex = texture2D(map, clamp(muv, 0.0, 1.0));
    vec3 picture = mix(glass, tex.rgb, tex.a * inMap * hasMap);

    // Powers up outward from the fingertip
    vec2 fromTouch = p - (touch - 0.5) * size;
    float dist = length(fromTouch);
    float reach = power * (length(size) + 0.3);
    float lit = 1.0 - smoothstep(reach - 0.22, reach, dist);
    float wave = exp(-pow((dist - reach) * 13.0, 2.0)) * (1.0 - smoothstep(0.75, 1.0, power)) * step(0.001, power);
    float lines = 0.5 + 0.5 * sin(p.y * 520.0);
    picture += accent * lines * 0.16 * (1.0 - smoothstep(0.35, 1.0, power));
    vec3 idle = mix(glass, mix(glass, tex.rgb, tex.a * inMap * hasMap), standby);
    vec3 color = mix(idle, picture, lit);
    // Light under his fingertip, with a tail where it came from
    vec2 tip = p - (finger - 0.5) * size;
    vec2 tail = (trail - finger) * size;
    float along = clamp(dot(tip, tail) / max(dot(tail, tail), 1e-5), 0.0, 1.0);
    float glow = exp(-length(tip) * 32.0) * 0.95 + exp(-length(tip - tail * along) * 34.0) * (1.0 - along) * 0.75;
    glow += exp(-pow((length(tip) - 0.075) * 70.0, 2.0)) * 0.55;
    vec3 light = mix(accent, vec3(1.0, 0.95, 0.85), exp(-length(tip) * 30.0));
    color = mix(color, light, clamp(glow, 0.0, 1.0) * contact);

    // Scroll bar
    float travel = size.y * 0.5 - 0.3;
    float bar = 1.0 - smoothstep(0.0, 0.006, box(p - vec2(size.x * 0.5 - 0.065, travel * (1.0 - 2.0 * pan)), vec2(0.009, 0.16), 0.009));
    color = mix(color, accent, bar * zoom);
    color = mix(color, glass, bezel);

    // Rings around the press
    float ring = 0.0;
    for (int i = 0; i < 3; i++) {
      float r = ripple * 1.1 - float(i) * 0.11;
      ring += exp(-pow((dist - r) * 34.0, 2.0)) * step(0.0, r) * max(0.0, 1.0 - ripple * 1.15);
    }
    color += accent * (wave * 0.9 + ring * 1.1);

    // Sheen that drifts across, and a lit rim
    float sweep = p.x * 0.8 - p.y * 0.55 + sin(time * 0.35) * 0.7;
    color += vec3(0.05) * smoothstep(0.32, 0.0, abs(sweep)) * (0.5 + 0.5 * vUv.y);
    float rim = smoothstep(-0.012, -0.002, shape);
    color += mix(vec3(0.3), accent, 0.65) * rim * (0.45 + 0.4 * vUv.y);
    // Second pass, over the man standing behind the glass: a faint picture, with
    // the rim and the light under his finger at full strength
    float seen = mix(1.0, max(0.13, max(clamp(glow, 0.0, 1.0) * contact, rim * 0.85)) * veil, step(0.0, veil));
    gl_FragColor = vec4(color, inside * opacity * seen);
  }
`;

const glowShader = /* glsl */ `
  uniform vec3 accent;
  uniform float strength;
  uniform vec2 size;
  uniform vec2 outer;
  varying vec2 vUv;
  ${roundedBox}
  void main() {
    float d = box((vUv - 0.5) * outer, size * 0.5, 0.075);
    float g = exp(-max(d, 0.0) * 7.5);
    float edge = smoothstep(0.5, 0.36, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
    gl_FragColor = vec4(accent * g * edge * strength, 1.0);
  }
`;

const beamShader = /* glsl */ `
  uniform vec3 accent;
  uniform float strength;
  uniform float time;
  varying vec2 vUv;
  void main() {
    float fade = pow(1.0 - vUv.y, 1.7);
    float streaks = 0.65 + 0.35 * sin(vUv.x * 75.0 + time * 0.5);
    gl_FragColor = vec4(accent * fade * streaks * strength, 1.0);
  }
`;

const NO_REACH: [number, number, number] = [0, 0, 0];
const eye = new THREE.Vector3();
const tip = new THREE.Vector3();

/** Spot on the glass that appears under his fingertip, as 0..1 coordinates. */
function touchPoint(finger: THREE.Vector3, camera: THREE.Vector3, monitor: THREE.Object3D, w: number, h: number, out: THREE.Vector2) {
  monitor.worldToLocal(eye.copy(camera));
  monitor.worldToLocal(tip.copy(finger)).sub(eye);
  // Line of sight against the cylinder the glass is bent around
  const oz = eye.z - SCREEN_RADIUS;
  const a = tip.x * tip.x + tip.z * tip.z;
  const b = 2 * (eye.x * tip.x + oz * tip.z);
  const c = eye.x * eye.x + oz * oz - SCREEN_RADIUS * SCREEN_RADIUS;
  const d = b * b - 4 * a * c;
  if (a < 1e-6 || d < 0) return;
  const t = (-b + Math.sqrt(d)) / (2 * a);
  const angle = Math.atan2(eye.x + tip.x * t, -(oz + tip.z * t));
  out.set((angle * SCREEN_RADIUS) / w + 0.5, (eye.y + tip.y * t) / h + 0.5);
}

/** Still image for cards that have no recording. */
function loadStill(tile: GalleryTile): THREE.Texture {
  const src = tile.detailImage ?? tile.texture;
  if (!src) return getGlassCardTexture(tile);
  const t = new THREE.TextureLoader().load(src);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

const aspectOf = (t: THREE.Texture | null) => {
  const img = t?.image as { videoWidth?: number; videoHeight?: number; width?: number; height?: number } | undefined;
  const w = img?.videoWidth || img?.width;
  const h = img?.videoHeight || img?.height;
  return w && h ? w / h : 0;
};

/**
 * Curved glass monitor. The chosen card flies off the wall and becomes this
 * screen, which wakes up where the avatar's finger touches it.
 */
export default function GlassMonitor({
  showRef,
  tile,
  onClosed,
  onOpenDetails,
  onDismiss,
}: {
  showRef: React.MutableRefObject<Showcase | null>;
  tile: GalleryTile;
  onClosed: () => void;
  onOpenDetails: () => void;
  onDismiss: () => void;
}) {
  const size = useThree((s) => s.size);
  const layout = useMemo(() => layoutFor(size.width / size.height), [size.width, size.height]);
  const { width: w, height: h } = layout;

  const groupRef = useRef<THREE.Group>(null);
  const baseRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const screenRef = useRef<THREE.ShaderMaterial>(null);
  const glowRef = useRef<THREE.ShaderMaterial>(null);
  const beamRef = useRef<THREE.ShaderMaterial>(null);
  const dimRef = useRef<THREE.MeshBasicMaterial>(null);

  const geo = useMemo(
    () => ({
      screen: sheet(w, h, 0),
      back: sheet(w, h, 0.045),
      glow: sheet(w + 1.1, h + 1.1, 0.07),
      band: edgeBand(w, h, 0.075, 0.045),
      beam: new THREE.CylinderGeometry(w * 0.42, 0.24, 1, 48, 1, true),
    }),
    [w, h],
  );
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const mats = useMemo(() => {
    const accent = new THREE.Color('#e0b988');
    const additive = {
      vertexShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    };
    const screen = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader: screenShader,
        uniforms: {
          map: { value: null },
          size: { value: new THREE.Vector2(w, h) },
          mapAspect: { value: 1.6 },
          hasMap: { value: 0 },
          power: { value: 0 },
          standby: { value: 0.85 },
          ripple: { value: -1 },
          time: { value: 0 },
          opacity: { value: 1 },
          zoom: { value: 0 },
          pan: { value: 0 },
          finger: { value: new THREE.Vector2(0.1, 0.5) },
          contact: { value: 0 },
          veil: { value: -1 },
          trail: { value: new THREE.Vector2(0.1, 0.5) },
          touch: { value: new THREE.Vector2(layout.touchUv.x, layout.touchUv.y) },
          accent: { value: accent },
        },
        transparent: true,
        toneMapped: false,
    });
    // Drawn again in front of him, sharing every setting but its own strength
    const front = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: screenShader,
      uniforms: { ...screen.uniforms, veil: { value: 0 } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    return {
      screen,
      front,
      glow: new THREE.ShaderMaterial({
        ...additive,
        fragmentShader: glowShader,
        uniforms: {
          accent: { value: accent },
          strength: { value: 0 },
          size: { value: new THREE.Vector2(w, h) },
          outer: { value: new THREE.Vector2(w + 1.1, h + 1.1) },
        },
      }),
      beam: new THREE.ShaderMaterial({
        ...additive,
        fragmentShader: beamShader,
        uniforms: { accent: { value: accent }, strength: { value: 0 }, time: { value: 0 } },
      }),
    };
  }, [w, h, layout.touchUv.x, layout.touchUv.y]);
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  const still = useMemo(() => (tile.cardVideo ? null : loadStill(tile)), [tile]);
  useEffect(
    () => () => {
      // Card artwork is cached and shared with the wall
      if (still && (tile.detailImage || tile.texture)) still.dispose();
    },
    [still, tile],
  );

  const pressed = useRef(false);
  const closed = useRef(false);
  const glide = useRef(0);
  const reach = useRef(new THREE.Vector3());
  const frontRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state, delta) => {
    const show = showRef.current;
    const group = groupRef.current;
    const screen = screenRef.current;
    const glow = glowRef.current;
    if (!show || !group || !screen || !glow) return;
    const dt = Math.min(delta, 0.05);
    show.t += dt;

    if (show.phase === 'fly' && show.t >= FLY) Object.assign(show, { phase: 'tap', t: 0 });
    if (show.phase === 'tap') {
      closed.current = false;
      if (show.pressed || show.t > TAP_LIMIT) Object.assign(show, { phase: 'on', t: 0 });
    }

    // Flight between the wall and the stage, on a slight arc
    const k =
      show.phase === 'fly'
        ? easeInOut(clamp(show.t / FLY, 0, 1))
        : show.phase === 'close'
          ? 1 - easeInOut(clamp(show.t / 0.7, 0, 1))
          : 1;
    const bob = Math.sin(state.clock.elapsedTime * 1.1) * 0.012 * k;
    group.position.lerpVectors(show.from.position, layout.position, k);
    group.position.y += Math.sin(k * Math.PI) * 0.25 + bob;
    group.rotation.set(0, lerp(show.from.yaw, layout.yaw + Math.sin(state.clock.elapsedTime * 0.45) * 0.012, k), 0);
    // Bring the glass to his hand: to the left one as he presses, over to the
    // right one as he scrolls. In between the first two it waits for him.
    const goal = show.hand ?? (show.take === 0 && (show.phase === 'fly' || show.phase === 'tap') ? 'touch' : null);
    const [rx, ry, rz] = goal ? layout.reach[goal] : NO_REACH;
    const shift = reach.current;
    shift.set(damp(shift.x, rx, 5.5, dt), damp(shift.y, ry, 5.5, dt), damp(shift.z, rz, 5.5, dt));
    const settled = !goal && (show.phase === 'on' || (show.phase === 'tap' && show.take > 0));
    glide.current = damp(glide.current, settled ? layout.glide : 0, 3.5, dt);
    group.position.x += (glide.current + shift.x) * k;
    group.position.y += shift.y * k;
    group.position.z += shift.z * k;
    // His swipe spins the monitor once around to the new card
    if (show.phase === 'on' && show.take > 0) {
      group.rotation.y -= show.dir * Math.PI * 2 * easeInOut(clamp(show.t / SPIN, 0, 1));
    }
    if (baseRef.current) baseRef.current.position.x = layout.position.x + glide.current + shift.x;
    group.scale.setScalar(lerp(CARD_HEIGHT / h, 1, k));
    // The press nudges the glass, then it springs back
    if (show.phase === 'on' && show.take === 0) {
      const push = Math.exp(-show.t * 6) * Math.cos(show.t * 16);
      group.position.z -= 0.035 * push;
      group.rotation.y += 0.02 * push;
    }

    const lit = show.phase === 'on' ? easeOut(clamp(show.t / 1.1, 0, 1)) : 0;
    const u = screen.uniforms;
    u.time.value = state.clock.elapsedTime;
    u.power.value = show.phase === 'close' ? damp(u.power.value, 0, 9, dt) : lit;
    // Carries the card's picture off the wall, then dims until he presses it
    u.standby.value = damp(u.standby.value, show.phase === 'fly' || show.phase === 'close' ? 0.85 : 0.22, 6, dt);
    const scrolling = show.phase === 'on' && show.hand === 'scroll';
    u.zoom.value = damp(u.zoom.value, scrolling ? 1 : 0, 7, dt);
    if (scrolling) u.pan.value = damp(u.pan.value, show.pan, 24, dt);
    else if (u.zoom.value < 0.01) u.pan.value = 0;
    u.contact.value = show.phase === 'on' ? show.contact : 0;
    group.updateMatrixWorld();
    touchPoint(show.finger, state.camera.position, group, w, h, u.finger.value);
    if (show.contact < 0.5) u.trail.value.copy(u.finger.value);
    else u.trail.value.lerp(u.finger.value, 1 - Math.exp(-3.5 * dt));
    // Everything lights up from the spot he pressed
    if (show.take === 0 && show.phase !== 'on') u.touch.value.copy(u.finger.value);
    u.ripple.value = show.phase === 'on' ? show.t : -1;
    u.opacity.value = show.phase === 'close' ? 1 - clamp((show.t - 0.45) / 0.25, 0, 1) : 1;

    let map: THREE.Texture | null = still;
    if (tile.cardVideo) {
      const { texture, video } = requestCardVideo(tile.monitorVideo ?? tile.cardVideo);
      if (show.phase === 'on' && !pressed.current && video.readyState >= 2) {
        video.currentTime = 0;
        pressed.current = true;
      }
      if (show.phase !== 'on') pressed.current = false;
      // The page holds still while his finger moves it
      video.playbackRate = scrolling ? 0.1 : 1;
      map = video.readyState >= 2 ? texture : getGlassCardTexture(tile);
    }
    const aspect = aspectOf(map);
    u.map.value = map;
    u.hasMap.value = map && aspect ? 1 : 0;
    if (aspect) u.mapAspect.value = aspect;

    glow.uniforms.strength.value = damp(glow.uniforms.strength.value, lit ? 0.42 : 0.08 * k, 5, dt);
    // The halo sits behind the screen, so it goes out while the back faces us
    const facing = Math.cos(group.rotation.y);
    glow.uniforms.strength.value *= THREE.MathUtils.smoothstep(facing, 0, 0.5);
    // The light beam only exists in the side-by-side layout
    const beam = beamRef.current?.uniforms;
    if (beam) {
      beam.time.value = state.clock.elapsedTime;
      beam.strength.value = damp(beam.strength.value, k > 0.95 ? (lit ? 0.3 : 0.1) : 0, 6, dt);
    }
    if (dimRef.current) dimRef.current.opacity = 0.72 * k;
    if (baseRef.current) baseRef.current.scale.setScalar(Math.max(0.001, k));
    const front = frontRef.current;
    if (front) {
      front.uniforms.veil.value = damp(front.uniforms.veil.value, scrolling ? 1 : 0, 9, dt);
      front.visible = front.uniforms.veil.value > 0.01;
    }
    if (ringRef.current) ringRef.current.rotation.z += dt * 0.35;

    if (show.phase === 'close' && show.t > 0.72 && !closed.current) {
      closed.current = true;
      onClosed();
    }
  });

  const bottom = layout.position.y - h / 2;
  const beamHeight = bottom - FLOOR_Y - 0.03;

  return (
    <>
      {/* Darkens the wall behind the stage; clicking it closes the monitor */}
      <mesh
        position={[0, 0, -1.5]}
        renderOrder={3}
        onClick={(e) => {
          e.stopPropagation();
          onDismiss();
        }}
        onPointerOver={(e) => e.stopPropagation()}
      >
        <planeGeometry args={[40, 24]} />
        <meshBasicMaterial ref={dimRef} color="#030304" transparent opacity={0} depthWrite={false} />
      </mesh>

      {!layout.stacked && (
        <group ref={baseRef} position={[layout.position.x, FLOOR_Y, layout.position.z]}>
          <mesh position={[0, beamHeight / 2, 0]} scale={[1, beamHeight, 0.45]} geometry={geo.beam} renderOrder={4}>
            <primitive ref={beamRef} object={mats.beam} attach="material" />
          </mesh>
          <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
            <ringGeometry args={[0.345, 0.352, 64, 1, 0, Math.PI * 1.55]} />
            <meshBasicMaterial color="#e0b988" toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.004, 0]}>
            <cylinderGeometry args={[0.27, 0.31, 0.05, 48]} />
            <meshStandardMaterial color="#17171c" metalness={0.85} roughness={0.32} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
            <ringGeometry args={[0.2, 0.235, 64]} />
            <meshBasicMaterial color="#ffd9a3" toneMapped={false} />
          </mesh>
        </group>
      )}

      <group ref={groupRef}>
        <mesh geometry={geo.glow} renderOrder={4} raycast={() => null}>
          <primitive ref={glowRef} object={mats.glow} attach="material" />
        </mesh>
        <mesh geometry={geo.back} renderOrder={5} raycast={() => null}>
          <meshStandardMaterial color="#34343e" metalness={0.15} roughness={0.45} side={THREE.BackSide} />
        </mesh>
        <mesh geometry={geo.band} renderOrder={5} raycast={() => null}>
          <meshStandardMaterial color="#c79a63" metalness={0.75} roughness={0.28} emissive="#3a2611" side={THREE.DoubleSide} />
        </mesh>
        <mesh
          geometry={geo.screen}
          renderOrder={6}
          onClick={(e) => {
            e.stopPropagation();
            if (showRef.current?.phase === 'on') onOpenDetails();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <primitive ref={screenRef} object={mats.screen} attach="material" />
        </mesh>
        <mesh geometry={geo.screen} renderOrder={9} raycast={() => null}>
          <primitive ref={frontRef} object={mats.front} attach="material" />
        </mesh>
      </group>
    </>
  );
}
