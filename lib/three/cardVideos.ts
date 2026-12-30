import * as THREE from 'three';

/**
 * Screen recordings for the 3D cards. Panels that show the same project share
 * one <video>, and only recordings on panels in view are loaded and played.
 */
export interface CardVideo {
  texture: THREE.VideoTexture;
  video: HTMLVideoElement;
  /** Timestamp of the last frame in which a panel using it was in view. */
  lastSeen: number;
}

const videos = new Map<string, CardVideo>();

export function requestCardVideo(src: string): CardVideo {
  let entry = videos.get(src);
  if (!entry) {
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    // Fetched whole: a dozen streaming videos would hold every connection the
    // browser allows per site and block the full video in the detail view.
    fetch(src)
      .then((res) => (res.ok ? res.blob() : Promise.reject(new Error(String(res.status)))))
      .then((blob) => {
        video.src = URL.createObjectURL(blob);
      })
      .catch(() => {}); // the card keeps its still image
    const texture = new THREE.VideoTexture(video);
    // Mixed with the card artwork in display space, so no colour conversion.
    texture.colorSpace = THREE.NoColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    entry = { texture, video, lastSeen: 0 };
    videos.set(src, entry);
  }
  entry.lastSeen = performance.now();
  return entry;
}

/** Plays recordings seen in the last moment and pauses the rest. */
export function syncCardVideos(playing: boolean) {
  const now = performance.now();
  videos.forEach(({ video, lastSeen }) => {
    if (playing && now - lastSeen < 500) {
      if (video.paused && video.readyState >= 2) video.play().catch(() => {});
    } else if (!video.paused) {
      video.pause();
    }
  });
}

export function pauseCardVideos() {
  videos.forEach(({ video }) => video.pause());
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Rounded-corner recording with the card artwork (badge, title, border) on top.
const fragmentShader = /* glsl */ `
  uniform sampler2D clip;
  uniform sampler2D artwork;
  uniform float opacity;
  varying vec2 vUv;
  void main() {
    vec2 halfSize = vec2(310.0, 190.0);
    vec2 q = abs((vUv - 0.5) * vec2(640.0, 400.0)) - halfSize + 24.0;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 24.0;
    float inside = 1.0 - smoothstep(-0.8, 0.8, d);
    vec4 art = texture2D(artwork, vUv);
    vec3 color = mix(texture2D(clip, vUv).rgb, art.rgb, art.a);
    gl_FragColor = vec4(color, max(inside, art.a) * opacity);
  }
`;

export function createCardVideoMaterial(clip: THREE.Texture, artwork: THREE.Texture) {
  return new THREE.ShaderMaterial({
    uniforms: {
      clip: { value: clip },
      artwork: { value: artwork },
      opacity: { value: 0.9 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
}
