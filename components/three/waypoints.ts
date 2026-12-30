import * as THREE from 'three';

export type IslandId = 'hero' | 'about' | 'skills' | 'projects' | 'research' | 'services' | 'contact';

export type Waypoint = {
  id: IslandId;
  label: string;
  /** World-space center of this 3D island. */
  islandPos: [number, number, number];
  /** Camera position when focused on this island. */
  camPos: [number, number, number];
  /** Camera lookAt target when focused on this island. */
  lookAt: [number, number, number];
};

/**
 * Connected 3D islands arranged along a sweeping S-curve in 3D space.
 * As the user scrolls through the DOM sections (#hero -> #about -> #skills ->
 * #projects -> #research -> #services -> #contact), `journey.t` advances from
 * 0 to 6 and the camera glides along the spline through each island.
 */
export const WAYPOINTS: Waypoint[] = [
  {
    id: 'hero',
    label: 'Hero',
    islandPos: [0, 0, 0],
    camPos: [0, 0.35, 5.4],
    lookAt: [-1.15, 0.15, 0],
  },
  {
    id: 'about',
    label: 'About',
    islandPos: [7.5, -1.2, -7.5],
    camPos: [7.5, 0.25, -2.1],
    lookAt: [6.4, -1.0, -7.5],
  },
  {
    id: 'skills',
    label: 'Skills',
    islandPos: [-7.5, -2.2, -16],
    camPos: [-7.5, -1.2, -9.8],
    lookAt: [-7.5, -2.2, -16],
  },
  {
    id: 'projects',
    label: 'Projects',
    islandPos: [8.0, -3.2, -25],
    camPos: [8.0, -2.0, -18.6],
    lookAt: [8.0, -3.1, -25],
  },
  {
    id: 'research',
    label: 'Research',
    islandPos: [-7.0, -4.0, -34],
    camPos: [-7.0, -3.1, -28.4],
    lookAt: [-5.8, -3.9, -34],
  },
  {
    id: 'services',
    label: 'Services',
    islandPos: [7.0, -5.0, -43],
    camPos: [7.0, -3.9, -36.8],
    lookAt: [7.0, -5.0, -43],
  },
  {
    id: 'contact',
    label: 'Contact',
    islandPos: [0, -6.0, -52],
    camPos: [0, -5.0, -46.4],
    lookAt: [1.3, -5.9, -52],
  },
];

export const cameraSpline = new THREE.CatmullRomCurve3(
  WAYPOINTS.map((w) => new THREE.Vector3(...w.camPos)),
  false,
  'catmullrom',
  0.35,
);

export const lookAtSpline = new THREE.CatmullRomCurve3(
  WAYPOINTS.map((w) => new THREE.Vector3(...w.lookAt)),
  false,
  'catmullrom',
  0.35,
);

