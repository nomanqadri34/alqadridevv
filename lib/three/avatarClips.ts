import * as THREE from 'three';

/**
 * Real footage of Noman with the background removed. Each file is an ordinary
 * MP4 holding the picture on the left and its transparency on the right, which
 * every browser can decode (transparent WebM does not work in Safari).
 */
const FOLDER = '/media/noman/';
// Bump whenever the files change, so browsers fetch the new ones
const VERSION = 5;

export type ClipName =
  | 'relax'
  | 'wave'
  | 'welcome'
  | 'peace'
  | 'point'
  | 'thumbs'
  | 'fist'
  | 'thinking'
  | 'turn'
  | 'goodbye'
  | 'touch'
  | 'present'
  | 'scroll'
  | 'swipe'
  | 'slide';

/** Seconds into the clip at which his hand reaches the screen. */
export const PRESS_AT: Partial<Record<ClipName, number>> = { touch: 1.0, swipe: 0.9, slide: 1.42 };

/**
 * His index fingertip while it is on the glass: seconds into the clip, then
 * pixels from the top left of the 800x1280 picture, read off the footage.
 */
const FINGER_TRACK: Partial<Record<ClipName, [number, number, number][]>> = {
  touch: [
    [0.92, 684, 345],
    [1.25, 687, 345],
  ],
  scroll: [
    [0.25, 368, 697],
    [0.42, 367, 692],
    [0.58, 378, 647],
    [0.75, 383, 580],
    [0.92, 378, 503],
    [1.08, 357, 388],
    [1.25, 342, 315],
    [1.42, 328, 297],
    [1.54, 333, 317],
    [1.79, 333, 315],
    [2.04, 347, 303],
    [2.21, 368, 317],
    [2.38, 380, 353],
    [2.54, 383, 397],
    [2.71, 388, 440],
    [2.88, 387, 497],
    [3.04, 383, 553],
    [3.21, 380, 610],
    [3.38, 375, 660],
    [3.54, 370, 688],
    [3.67, 368, 695],
  ],
};
const SCROLL_TOP = 297;
const SCROLL_BOTTOM = 697;

export interface Fingertip {
  /** Pixels in the 800x1280 picture. */
  x: number;
  y: number;
  /** 0..1, how firmly the finger is on the glass. */
  contact: number;
  /** 0 with the finger at its lowest, 1 at its highest. */
  pan: number;
}

/** Writes where his finger is `t` seconds into a clip; false if it never touches the glass. */
export function fingertipAt(clip: ClipName, t: number, out: Fingertip) {
  const track = FINGER_TRACK[clip];
  if (!track) return false;
  const last = track[track.length - 1];
  let i = 1;
  while (i < track.length - 1 && t > track[i][0]) i++;
  const [t0, x0, y0] = track[i - 1];
  const [t1, x1, y1] = track[i];
  const k = THREE.MathUtils.clamp((t - t0) / (t1 - t0), 0, 1);
  out.x = x0 + (x1 - x0) * k;
  out.y = y0 + (y1 - y0) * k;
  const { smoothstep } = THREE.MathUtils;
  out.contact = smoothstep(t, track[0][0], track[0][0] + 0.2) - smoothstep(t, last[0], last[0] + 0.2);
  out.pan = clip === 'scroll' ? (SCROLL_BOTTOM - out.y) / (SCROLL_BOTTOM - SCROLL_TOP) : 0;
  return true;
}

export const GESTURES: { id: ClipName; label: string }[] = [
  { id: 'wave', label: 'Wave' },
  { id: 'welcome', label: 'Welcome' },
  { id: 'thumbs', label: 'Thumbs up' },
  { id: 'peace', label: 'Peace' },
  { id: 'point', label: 'Point' },
  { id: 'fist', label: 'Fist' },
  { id: 'thinking', label: 'Thinking' },
  { id: 'turn', label: 'Turn 360°' },
  { id: 'goodbye', label: 'Goodbye' },
];

/**
 * What he does when a part of him is clicked. Clicking the same part again
 * moves on to its next gesture.
 */
const CLICK_ZONES = {
  head: ['thinking'],
  rightArm: ['wave', 'thumbs', 'fist'],
  leftArm: ['point', 'peace'],
  chest: ['welcome', 'goodbye'],
  legs: ['turn'],
} satisfies Record<string, ClipName[]>;
export type ClickZone = keyof typeof CLICK_ZONES;

/** Part of him at a point of his outline, 0..1 from the bottom left. */
export function zoneAt(x: number, y: number): ClickZone {
  if (y > 0.82) return 'head';
  if (y < 0.45) return 'legs';
  if (x < 0.32) return 'rightArm'; // he faces us, so his right is on our left
  return x > 0.68 ? 'leftArm' : 'chest';
}

export function gestureFor(zone: ClickZone, clicks: number): ClipName {
  const list: ClipName[] = CLICK_ZONES[zone];
  return list[clicks % list.length];
}

export interface Clip {
  video: HTMLVideoElement;
  texture: THREE.VideoTexture;
  loaded: Promise<void>;
}

/** Loads clips on demand and keeps them for the life of the gallery. */
export class ClipLibrary {
  private clips = new Map<ClipName, Clip>();

  get(name: ClipName): Clip {
    const known = this.clips.get(name);
    if (known) return known;
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.loop = name === 'relax';
    const texture = new THREE.VideoTexture(video);
    // Shown exactly as filmed, so no colour conversion
    texture.colorSpace = THREE.NoColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    const loaded = fetch(`${FOLDER}${name}.mp4?v=${VERSION}`)
      .then((res) => (res.ok ? res.blob() : Promise.reject(new Error(`${name}: ${res.status}`))))
      .then(
        (blob) =>
          new Promise<void>((resolve, reject) => {
            video.addEventListener('loadeddata', () => resolve(), { once: true });
            video.addEventListener('error', () => reject(new Error(`${name} cannot be played`)), { once: true });
            video.src = URL.createObjectURL(blob);
            // iPhones only decode the first frame once playback is requested
            video.load();
          }),
      );
    // Try again if it is still needed in a while
    loaded.catch(() => window.setTimeout(() => this.clips.delete(name), 5000));
    const clip = { video, texture, loaded };
    this.clips.set(name, clip);
    return clip;
  }

  has(name: ClipName) {
    return this.clips.has(name);
  }

  pauseAll() {
    this.clips.forEach(({ video }) => video.pause());
  }

  dispose() {
    this.clips.forEach(({ video, texture }) => {
      video.pause();
      if (video.src) URL.revokeObjectURL(video.src);
      video.removeAttribute('src');
      texture.dispose();
    });
    this.clips.clear();
  }
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D current;
  uniform sampler2D previous;
  uniform float blend;
  uniform float reveal;
  uniform float hover;
  varying vec2 vUv;

  float matte(sampler2D t, vec2 uv) {
    return smoothstep(0.05, 0.95, texture2D(t, vec2(0.5 + clamp(uv.x, 0.003, 0.997) * 0.5, uv.y)).r);
  }
  // Colour with premultiplied transparency, so two clips can be mixed
  vec4 person(sampler2D t, vec2 uv) {
    float a = matte(t, uv);
    vec3 c = texture2D(t, vec2(clamp(uv.x, 0.003, 0.997) * 0.5, uv.y)).rgb;
    // Warm light from the studio catches his outline and separates the dark
    // clothes from the dark room
    vec2 e = vec2(0.0062, 0.0035);
    float around = (matte(t, uv + vec2(e.x, 0.0)) + matte(t, uv - vec2(e.x, 0.0)) + matte(t, uv + vec2(0.0, e.y))) / 3.0;
    c += vec3(0.88, 0.72, 0.53) * (1.0 - around) * a * (0.3 + hover * 0.75);
    return vec4(c * a, a);
  }

  void main() {
    vec4 p = person(current, vUv);
    if (blend < 1.0) p = mix(person(previous, vUv), p, blend);
    // Light sweeps from the floor upwards as he appears
    float edge = reveal * 1.15 - vUv.y;
    float shown = smoothstep(0.0, 0.05, edge);
    float line = exp(-pow(edge * 26.0, 2.0)) * step(0.001, reveal) * step(reveal, 0.999);
    p *= shown;
    p.rgb += vec3(0.88, 0.72, 0.53) * line * p.a;
    if (p.a < 0.004) discard;
    gl_FragColor = p;
  }
`;

export function createAvatarMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      current: { value: null },
      previous: { value: null },
      blend: { value: 1 },
      reveal: { value: 0 },
      hover: { value: 0 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    toneMapped: false,
  });
}
