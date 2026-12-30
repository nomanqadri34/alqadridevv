import * as THREE from 'three';
import type { GalleryTile } from '@/lib/data/gallery';

/**
 * State of the "touch a card" sequence, shared between the monitor, the avatar
 * and the camera without re-rendering React:
 *   fly   the card leaves the wall while the avatar walks to his mark
 *   tap   he reaches out and presses the glass, or swipes to another card
 *   on    the screen powers up from the touch point and the video plays
 *   close the monitor returns to where the card came from
 */
export type ShowPhase = 'fly' | 'tap' | 'on' | 'close';

export interface Showcase {
  tile: GalleryTile;
  phase: ShowPhase;
  /** Seconds in the current phase. */
  t: number;
  from: { position: THREE.Vector3; yaw: number };
  /** 0 for the first press, then one more for every card he swipes to. */
  take: number;
  /** 1 when he swiped forward to this card, -1 when he went back. */
  dir: 1 | -1;
  /** His hand has reached the glass. */
  pressed: boolean;
  /** The visitor asked him to slide the page again. */
  scroll: boolean;
  /** What his hand is doing on the glass right now. */
  hand: 'touch' | 'scroll' | null;
  /** His fingertip, in the scene. */
  finger: THREE.Vector3;
  /** 0..1, how firmly the finger is on the glass. */
  contact: number;
  /** Page position under his finger: 0 top, 1 bottom. */
  pan: number;
}

export interface ShowLayout {
  stacked: boolean;
  width: number;
  height: number;
  position: THREE.Vector3;
  yaw: number;
  avatar: { x: number; z: number };
  camera: THREE.Vector3;
  look: THREE.Vector3;
  /** Touch point on the glass, 0..1. */
  touchUv: { x: number; y: number };
  /** Sideways glide after the first press, making room for his open hand. */
  glide: number;
  /** Shifts that bring the glass under his left (touch) and right (scroll) index finger. */
  reach: Record<'touch' | 'scroll', [x: number, y: number, z: number]>;
}

export const SCREEN_RADIUS = 2.9;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Monitor beside him on wide screens, above him on tall ones. */
export function layoutFor(aspect: number): ShowLayout {
  if (aspect < 1.25) {
    const width = Math.min(1.72 * (aspect / 0.51), 1.9);
    return {
      stacked: true,
      width,
      height: width / 1.6,
      position: V(0, 0.84 + width / 3.2, 0),
      yaw: 0,
      avatar: { x: 0, z: 0 },
      camera: V(0, 0.28, 3.85),
      look: V(0, 0.02, 0),
      touchUv: { x: 0.74, y: 0.06 },
      glide: 0,
      reach: { touch: [0, -0.98, -0.55], scroll: [0, -1.5, -0.55] },
    };
  }
  return {
    stacked: false,
    width: 2.4,
    height: 1.5,
    position: V(0.86, 0.2, -0.12),
    yaw: -0.14,
    avatar: { x: -0.74, z: 0.34 },
    camera: V(0.32, 0.22, 2.85),
    look: V(0.32, -0.02, 0),
    touchUv: { x: 0.02, y: 0.5 },
    glide: 0.15,
    reach: { touch: [-0.17, 0, 0], scroll: [-0.9, -0.1, 0] },
  };
}

/** Point on the curved glass (u, v in 0..1), pushed back by `depth`. */
export function onGlass(u: number, v: number, w: number, h: number, depth = 0) {
  const a = ((u - 0.5) * w) / SCREEN_RADIUS;
  const r = SCREEN_RADIUS + depth;
  return V(Math.sin(a) * r, (v - 0.5) * h, SCREEN_RADIUS - Math.cos(a) * r);
}
