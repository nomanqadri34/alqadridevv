import * as THREE from 'three';

const DIR = '/media/journey/';
/** Each film shows one object opening, on pure black: name -> width / height. */
export const FILMS: Record<string, number> = {
  briefcase: 1,
  cap: 846 / 620,
  chip: 858 / 620,
  medal: 808 / 620,
  book: 948 / 620,
  cube: 756 / 620,
  trophy: 436 / 620,
  speech: 830 / 600,
  envelope: 678 / 620,
};

/** Dust positions (1 unit = the object's height) and colours. */
export type Points = { at: THREE.BufferAttribute; tint: THREE.BufferAttribute };
export type Film = ReturnType<typeof createFilm>;

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uMap; uniform float uGone, uAspect; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
void main(){
  vec3 c = texture2D(uMap, vUv).rgb;
  float top = max(c.r, max(c.g, c.b));
  // Black becomes see-through; the object's own dark parts stay nearly solid.
  float a = smoothstep(.03, .13, top);
  c = max(c - .012, 0.) * smoothstep(.012, .05, top);
  vec2 e = smoothstep(vec2(0.), vec2(.09), vUv) * smoothstep(vec2(0.), vec2(.09), 1. - vUv);
  float keep = e.x * e.y;
  vec2 q = vUv * vec2(uAspect, 1.);
  // Even spread of values, burning from the lower edge upwards.
  float v = mix(smoothstep(.2, .8, n(q * 9.) * .6 + n(q * 26.) * .4), vUv.y, .5);
  float edge = uGone * 1.1 - .06;
  float live = smoothstep(edge - .02, edge + .02, v);
  c += vec3(1., .62, .26) * a * .9 * (1. - smoothstep(edge, edge + .09, v)) * step(.002, uGone);
  gl_FragColor = vec4(c, a) * live * keep;
}`;

/** One object. Its film loads on demand and moves only when told to. */
export function createFilm(kind: string, small: boolean, changed: () => void) {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  const map = new THREE.VideoTexture(video);
  map.colorSpace = THREE.NoColorSpace;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  const aspect = FILMS[kind];
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(aspect, 1),
    new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      uniforms: { uMap: { value: map }, uGone: { value: 1 }, uAspect: { value: aspect } },
    }),
  );
  let state: 'idle' | 'loading' | 'ready' | 'gone' = 'idle';
  let retryAt = 0;
  let url = '';
  let want = 0;
  const catchUp = () => {
    if (state !== 'ready' || video.seeking) return;
    const t = want * (video.duration - 0.05);
    if (Math.abs(video.currentTime - t) > 0.02) video.currentTime = t;
  };
  video.addEventListener('seeked', () => {
    map.needsUpdate = true;
    changed();
    catchUp();
  });
  video.addEventListener('loadeddata', () => {
    if (state === 'gone') return;
    video.width = video.videoWidth;
    video.height = video.videoHeight;
    state = 'ready';
    map.needsUpdate = true;
    changed();
    catchUp();
  });
  const fail = () => {
    if (state === 'gone') return;
    state = 'idle';
    retryAt = performance.now() + 5000;
  };
  video.addEventListener('error', fail);

  return {
    mesh,
    /** Fetched whole, so moving through it never waits on the network. */
    load() {
      if (state !== 'idle' || performance.now() < retryAt) return;
      state = 'loading';
      fetch(`${DIR}${small ? 'small/' : ''}${kind}.mp4`)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then((b) => {
          if (state === 'gone') return;
          if (url) URL.revokeObjectURL(url);
          url = URL.createObjectURL(b);
          video.src = url;
          video.load();
        })
        .catch(fail);
    },
    /** 0 = closed, 1 = fully open. */
    seek(open: number) {
      want = open;
      catchUp();
    },
    show(pose: THREE.Object3D, gone: number) {
      if (state !== 'ready') return false;
      mesh.position.copy(pose.position);
      mesh.quaternion.copy(pose.quaternion);
      mesh.scale.copy(pose.scale);
      (mesh.material as THREE.ShaderMaterial).uniforms.uGone.value = gone;
      mesh.visible = true;
      return true;
    },
    dispose() {
      state = 'gone';
      video.removeAttribute('src');
      video.load();
      if (url) URL.revokeObjectURL(url);
      map.dispose();
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    },
  };
}

const wrap = (at: Float32Array, tint: Float32Array): Points => ({
  at: new THREE.BufferAttribute(at, 3),
  tint: new THREE.BufferAttribute(tint, 3),
});

/** Reads the first and last frame of every film and scatters dust over the bright parts. */
export async function readShapes(count: number) {
  const img = new Image();
  img.src = `${DIR}shapes.webp`;
  await img.decode();
  const names = Object.keys(FILMS);
  const T = img.naturalHeight / 2;
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const out: Record<string, { closed: Points; open: Points }> = {};
  const scatter = (col: number, row: number, aspect: number) => {
    const px = ctx.getImageData(col * T, row * T, T, T).data;
    const sum = new Float32Array(T * T);
    let total = 0;
    for (let i = 0; i < T * T; i++) {
      const v = Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]) / 255;
      total += v > 0.07 ? Math.pow(v, 0.7) : 0;
      sum[i] = total;
    }
    const at = new Float32Array(count * 3);
    const tint = new Float32Array(count * 3);
    for (let k = 0; k < count; k++) {
      const pick = Math.random() * total;
      let lo = 0;
      let hi = T * T - 1;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (sum[m] < pick) lo = m + 1;
        else hi = m;
      }
      at.set([(((lo % T) + Math.random()) / T - 0.5) * aspect, 0.5 - (Math.floor(lo / T) + Math.random()) / T, (Math.random() - 0.5) * 0.12], k * 3);
      for (let q = 0; q < 3; q++) tint[k * 3 + q] = Math.min(1, (px[lo * 4 + q] / 255) * 1.5 + 0.08);
    }
    return wrap(at, tint);
  };
  names.forEach((name, i) => (out[name] = { closed: scatter(i, 0, FILMS[name]), open: scatter(i, 1, FILMS[name]) }));
  return out;
}

/** Shapes with no film: a sheet the dust rains from, and a ball it sinks into. */
export function looseShape(kind: string, count: number): Points {
  const at = new Float32Array(count * 3);
  const tint = new Float32Array(count * 3);
  const v = new THREE.Vector3();
  const soft = () => Math.random() + Math.random() + Math.random() - 1.5; // thick in the middle, no hard edge
  for (let i = 0; i < count; i++) {
    if (kind === 'rain') at.set([soft() * 7, soft() * 2.4, soft() * 2], i * 3);
    else v.randomDirection().multiplyScalar(0.75 + Math.random() * 0.25).toArray(at, i * 3);
    tint.set([0.9, 0.64, 0.36], i * 3);
  }
  return wrap(at, tint);
}
