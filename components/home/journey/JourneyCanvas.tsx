'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { usePrefersReducedMotion } from '../../services/usePrefersReducedMotion';
import { FILMS, createFilm, looseShape, readShapes, type Film, type Points } from './films';
import s from './journey.module.css';

const HEADER = 76;
const FOV = 32;

type Stop = {
  kind: string;
  /** Page-space box the object may rest in. */
  x: number;
  top: number;
  bottom: number;
  size: number;
  /** Drawn height in pixels. */
  height: number;
  /** Scroll range over which it rests here. */
  from: number;
  to: number;
};
type Shape = { film: Film | null; closed: Points; open: Points };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const gentle = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * (0.5 + t * (1.5 - t));
};
/** min / max that round the corner, so a moving object never stops dead. */
const softMin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const softMax = (a: number, b: number, k: number) => -softMin(-a, -b, k);

const DUST_VERTEX = /* glsl */ `
attribute vec3 aFrom; attribute vec3 aTo; attribute vec3 aFromC; attribute vec3 aToC; attribute vec4 aSeed;
uniform mat4 uA, uB; uniform float uT, uReach, uPx, uCalm;
varying float vA; varying vec3 vC;
void main(){
  // The object unravels from its lower edge upwards and streams along one shared curve.
  float wait = mix(aSeed.x, clamp(aFrom.y + .5, 0., 1.), .6);
  float t = clamp((uT - wait * .42) / .58, 0., 1.);
  float e = t * t * t * (t * (t * 6. - 15.) + 10.);
  vec3 a = (uA * vec4(aFrom, 1.)).xyz, b = (uB * vec4(aTo, 1.)).xyz;
  vec3 p = mix(a, b, e);
  float lift = 4. * e * (1. - e);
  vec2 dir = normalize(uB[3].xy - uA[3].xy + vec2(0., -.001));
  p.xy += vec2(-dir.y, dir.x) * lift * uReach * .3 * uCalm;
  vec3 q = p / uReach;
  p += vec3(sin(q.y * 2.3 + e * 3.2), sin(q.x * 1.9 + e * 2.4), cos(q.y * 2. + e * 2.8)) * lift * uReach * .17 * uCalm;
  float spin = aSeed.y * 6.28318 + e * 4.;
  p += vec3(cos(spin), sin(spin) * .7, sin(spin * 1.3)) * lift * uReach * (.03 + .3 * aSeed.z * aSeed.z * aSeed.z) * uCalm;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * (.95 + aSeed.w * aSeed.w * aSeed.w * 2.6) * (1. + lift * .3);
  vC = mix(mix(aFromC, aToC, e), mix(vec3(.84, .55, .26), vec3(1., .88, .68), aSeed.w * aSeed.w), .15 + lift * .5);
  vA = smoothstep(0., .16, uT) * (1. - smoothstep(.8, 1., uT)) * (.3 + .6 * aSeed.w);
}`;
const DUST_FRAGMENT = /* glsl */ `
varying float vA; varying vec3 vC;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = smoothstep(.5, .12, d) * vA;
  if (a < .01) discard;
  gl_FragColor = vec4(vC * a, a * .55);
}`;

/**
 * One gold object that travels down the home page with the visitor. At every
 * `data-stage` spot it takes a new form and opens with the scroll; between spots it burns into dust and
 * re-forms. It sits behind the page content and never takes clicks.
 */
export default function JourneyCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const calm = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = ref.current!;
    const root = canvas.parentElement!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return; // No WebGL: the page simply has no travelling object.
    }
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // The films are already display-ready.
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 10000);
    const small = window.matchMedia('(max-width: 1023px)').matches;
    const COUNT = small ? 1800 : 5200;

    const seed = new Float32Array(COUNT * 4).map(() => Math.random());
    const dustGeo = new THREE.BufferGeometry();
    const blank = new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3);
    dustGeo.setAttribute('position', blank);
    dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    dustGeo.setAttribute('aFrom', blank);
    dustGeo.setAttribute('aTo', blank);
    dustGeo.setAttribute('aFromC', blank);
    dustGeo.setAttribute('aToC', blank);
    const dust = new THREE.Points(
      dustGeo,
      new THREE.ShaderMaterial({
        vertexShader: DUST_VERTEX,
        fragmentShader: DUST_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        uniforms: {
          uA: { value: new THREE.Matrix4() },
          uB: { value: new THREE.Matrix4() },
          uT: { value: 0 },
          uReach: { value: 100 },
          uPx: { value: 1 },
          uCalm: { value: calm ? 0.45 : 1 },
        },
      }),
    );
    dust.frustumCulled = false;
    dust.visible = false;
    scene.add(dust);
    const du = (dust.material as THREE.ShaderMaterial).uniforms;

    /* ---------- Shapes: a film of the object opening, and the dust that draws it ---------- */
    const shapes = new Map<string, Shape>();
    const buildShapes = async (kinds: string[]) => {
      const points = await readShapes(COUNT);
      for (const kind of kinds) {
        if (!FILMS[kind]) {
          const p = looseShape(kind, COUNT);
          shapes.set(kind, { film: null, closed: p, open: p });
          continue;
        }
        const film = createFilm(kind, small, () => wake());
        film.mesh.visible = false;
        scene.add(film.mesh);
        shapes.set(kind, { film, ...points[kind] });
      }
    };

    /* ---------- Where the object rests ---------- */
    let stops: Stop[] = [];
    let unfolds: { el: HTMLElement; top: number; p: number }[] = [];
    let W = 0;
    let H = 0;
    const measure = () => {
      W = root.clientWidth;
      H = canvas.clientHeight;
      const y0 = window.scrollY;
      const mid = (HEADER + H) / 2;
      const found: Stop[] = [];
      for (const el of root.querySelectorAll<HTMLElement>('[data-stage]')) {
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height) continue;
        const size = Math.min(b.width, b.height * 0.94, +el.dataset.size!, (H - HEADER) * 0.78, W * 0.7);
        const top = b.top + y0;
        const pad = size / 2;
        let from = top + pad - mid - H * 0.18;
        const hold = FILMS[el.dataset.stage!] ? H * 0.42 : H * 0.04;
        const to = Math.max(top + b.height - pad - mid, from + hold);
        const prev = found[found.length - 1];
        if (prev) {
          // Leave room for an unhurried change: first from the previous rest, then by arriving later.
          const short = prev.to + H * 0.52 - from;
          if (short > 0) prev.to -= Math.min(short, Math.max(0, prev.to - prev.from - H * 0.42));
          from = Math.max(from, prev.to + H * (FILMS[prev.kind] ? 0.52 : 0.4));
        }
        const kind = el.dataset.stage!;
        // Small spots beside a heading may spill sideways; full columns may not.
        const height = FILMS[kind] ? Math.min(size * 1.12, (b.width * (b.width < 280 ? 1.4 : 1.04)) / FILMS[kind]) : pad * 0.92;
        found.push({ kind, x: b.left + b.width / 2, top, bottom: top + b.height, size, height, from, to: Math.max(to, from + hold) });
      }
      stops = found;
      unfolds = calm
        ? []
        : [...root.querySelectorAll<HTMLElement>('[data-unfold]')].map((el) => {
            const keep = el.style.transform;
            el.style.transform = 'none';
            const top = el.getBoundingClientRect().top + y0;
            el.style.transform = keep;
            return { el, top, p: -1 };
          });
    };
    const resize = () => {
      measure();
      const ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.25);
      renderer.setPixelRatio(ratio);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      // One world unit is one CSS pixel on the page plane.
      camera.position.z = H / 2 / Math.tan((FOV * Math.PI) / 360);
      camera.updateProjectionMatrix();
      du.uPx.value = ratio * 1.25;
      du.uReach.value = Math.min(H, W) * 0.3;
      wake();
    };

    /* ---------- Drawing ---------- */
    const pose = new THREE.Object3D();
    const pointer = { x: 0, y: 0, lx: 0, ly: 0 };
    let lead = window.scrollY;
    let soft = lead;
    let raf = 0;
    let last = 0;
    let shown = false;
    let ready = false;

    const place = (stop: Stop, turn: number, now: number, near: boolean) => {
      const y = window.scrollY;
      const pad = stop.size / 2;
      const mid = (HEADER + H) / 2;
      // In a spot barely larger than the object there is no room to ease, so it sits in the centre.
      const round = Math.min(H * 0.16, Math.max(1, stop.bottom - stop.top - stop.size));
      let cy = softMax(softMin(mid, stop.bottom - pad - y, round), stop.top + pad - y, round);
      if (!near) cy = clamp(cy, -H * 0.35, H * 1.35);
      const bob = calm ? 0 : Math.sin(now * 0.0011) * stop.size * 0.018;
      pose.position.set(stop.x - W / 2, H / 2 - cy + bob, 0);
      pose.rotation.set(pointer.ly * 0.14, turn + pointer.lx * 0.26 + (calm ? 0 : Math.sin(now * 0.0006) * 0.06), 0);
      pose.scale.setScalar(stop.height);
      pose.updateMatrix();
      return cy;
    };

    const frame = (now: number) => {
      raf = 0;
      const y = window.scrollY;
      const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
      const moving = Math.abs(y - soft) > 0.4;
      // At rest only a slow float is left, so half the frames are enough.
      if (!moving && shown && dt < 0.028) return queue();
      last = now;
      // Two eased followers in a row: movement starts and ends gently, with no jerk between wheel steps.
      if (Math.abs(y - soft) > H * 2.5) lead = soft = y;
      const pull = 1 - Math.exp(-dt * 15);
      lead += (y - lead) * pull;
      soft += (lead - soft) * pull;
      pointer.lx += (pointer.x - pointer.lx) * (1 - Math.exp(-dt * 5));
      pointer.ly += (pointer.y - pointer.ly) * (1 - Math.exp(-dt * 5));

      let i = 0;
      while (i < stops.length - 1 && soft >= stops[i + 1].from) i++;
      const here = stops[i];
      const next = stops[i + 1];
      let t = 0;
      if (here && next && soft > here.to) {
        // Across a long section the object waits, then arrives with the next stop.
        const start = Math.max(here.to, next.from - H * 1.05);
        t = clamp((soft - start) / (next.from - start));
      }
      if (here && soft < here.from) t = 0;

      const a = here && shapes.get(here.kind);
      const b = next && shapes.get(next.kind);
      for (const x of shapes.values()) if (x.film) x.film.mesh.visible = false;
      // Fetch films a couple of stops ahead of the visitor.
      for (let q = i - 1; q <= i + 2; q++) shapes.get(stops[q]?.kind)?.film?.load();
      shown = false;

      if (here && a && b && t > 0 && t < 1) {
        place(here, 0, now, false);
        du.uA.value.copy(pose.matrix);
        const by = place(next, -0.3, now, false);
        du.uB.value.copy(pose.matrix);
        du.uT.value = t;
        dustGeo.attributes.aFrom = a.open.at;
        dustGeo.attributes.aFromC = a.open.tint;
        dustGeo.attributes.aTo = b.closed.at;
        dustGeo.attributes.aToC = b.closed.tint;
        dust.visible = by < H * 1.34 || t < 0.6;
        shown = dust.visible;
      } else dust.visible = false;

      const solidNow = t < 0.5 ? here : next;
      const shape = t < 0.5 ? a : b;
      if (solidNow && shape?.film) {
        const gone = t < 0.5 ? gentle(0, 0.47, t) : 1 - gentle(0.53, 1, t);
        const run = clamp((soft - solidNow.from) / Math.min(solidNow.to - solidNow.from, H * 0.62));
        const early = i === 0 && soft < solidNow.from;
        const open = t < 0.5 ? clamp((run - 0.04) / 0.74) : 0;
        shape.film.seek(open);
        const cy = place(solidNow, -0.3 * (1 - smooth(0, 0.7, open)), now, true);
        // It leans into the journey as it breaks up, and settles as it forms.
        const other = t < 0.5 ? next : here;
        if (gone > 0 && other) {
          pose.position.x += clamp(other.x - solidNow.x, -W * 0.5, W * 0.5) * gone * 0.07;
          pose.position.y += (t < 0.5 ? -1 : 1) * gone * H * 0.045;
          pose.scale.multiplyScalar(1 - gone * 0.07);
        }
        if (gone < 1 && !early && cy > -solidNow.size && cy < H + solidNow.size) shown = shape.film.show(pose, gone) || shown;
      }

      for (const u of unfolds) {
        const p = smooth(0, 1, (H * 1.02 - (u.top - soft)) / (H * 0.5));
        if (u.p === p) continue;
        u.p = p;
        u.el.style.transform = p >= 1 ? '' : `perspective(1100px) translate3d(0, ${((1 - p) * 46).toFixed(1)}px, 0) rotateX(${((1 - p) * -46).toFixed(2)}deg)`;
        u.el.style.opacity = p >= 1 ? '' : (0.15 + 0.85 * p).toFixed(3);
      }

      renderer.render(scene, camera);
      const lean = Math.abs(pointer.x - pointer.lx) + Math.abs(pointer.y - pointer.ly) > 0.004;
      if (moving || (shown && (!calm || lean))) queue();
    };
    const queue = () => {
      if (!raf && ready && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      last = performance.now() - 40;
      queue();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer.x = (e.clientX / W) * 2 - 1;
      pointer.y = (e.clientY / H) * 2 - 1;
      if (shown) queue();
    };

    resize();
    let dead = false;
    let timer = 0;
    const prepare = async () => {
      try {
        await buildShapes([...new Set(stops.map((x) => x.kind))]);
        if (dead) return;
        // Compile while hidden so the first drop does not stutter.
        dust.visible = true;
        await renderer.compileAsync(scene, camera);
      } catch {
        return; // Without its shapes the page simply has no travelling object.
      }
      if (dead) return;
      ready = true;
      measure();
      wake();
    };
    timer = window.setTimeout(prepare, 1200);

    // Late images and fonts change section heights: re-measure, but keep the drawing size.
    const remeasure = () => {
      if (root.clientWidth !== W || canvas.clientHeight !== H) resize();
      else {
        measure();
        wake();
      }
    };
    const watch = new ResizeObserver(remeasure);
    watch.observe(root);
    const lost = (e: Event) => e.preventDefault();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', remeasure);
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', wake);
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      dead = true;
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      watch.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', remeasure);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', wake);
      canvas.removeEventListener('webglcontextlost', lost);
      for (const { el } of unfolds) el.style.transform = el.style.opacity = '';
      for (const x of shapes.values()) x.film?.dispose();
      dustGeo.dispose();
      (dust.material as THREE.Material).dispose();
      renderer.dispose();
    };
  }, [calm]);

  return <canvas ref={ref} aria-hidden="true" className={s.canvas} />;
}
