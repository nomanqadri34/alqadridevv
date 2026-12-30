/**
 * Dev-only: produces web-optimised textures for the 3D scene (WebP, power-of-two
 * friendly widths) and a light poster. Uses `sharp`, which ships with Next.js.
 *
 *   node scripts/optimize-images.mjs
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const p = (rel) => path.join(root, rel);
mkdirSync(p('textures/projects'), { recursive: true });

const jobs = [
  // 3D portrait: texture + responsive poster
  ['assets/noman-3d-portrait.jpg', 'textures/portrait.webp', { width: 768 }],
  ['assets/noman-3d-portrait.jpg', 'assets/noman-3d-portrait.webp', { width: 640 }],
  ['assets/research/ijsat-11585-certificate.jpg', 'textures/certificate.webp', { width: 1024 }],
  ['assets/research/ijsat-11585-certificate.jpg', 'assets/research/ijsat-11585-certificate.webp', { width: 1024 }],
  // Project screenshots (laptop screens are 16:10)
  ['assets/projects/pjbite.png', 'textures/projects/pjbite.webp', { width: 1024, height: 640 }],
  ['assets/projects/loveandparampara.png', 'textures/projects/loveandparampara.webp', { width: 1024, height: 640 }],
  ['assets/thumbnails/alanxa-ai.jpg', 'textures/projects/alanxa.webp', { width: 1024, height: 640 }],
  ['assets/thumbnails/adhhar analtics platform.jpg', 'textures/projects/aadhaar.webp', { width: 1024, height: 640 }],
  // Card thumbnails for the HTML grid (next/image will further resize)
  ['assets/projects/pjbite.png', 'assets/projects/pjbite.webp', { width: 1200 }],
  ['assets/projects/loveandparampara.png', 'assets/projects/loveandparampara.webp', { width: 1200 }],
];

for (const [src, dest, size] of jobs) {
  await sharp(p(src))
    .resize({ ...size, fit: 'cover', position: 'top' })
    .webp({ quality: 78 })
    .toFile(p(dest));
  console.log('✓', dest);
}
