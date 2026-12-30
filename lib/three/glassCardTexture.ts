'use client';
import * as THREE from 'three';
import type { GalleryTile } from '@/lib/data/gallery';
import { techIcons, type TechIcon } from '@/lib/data/techIcons';

const W = 640;
const H = 400;

const ICON_BY_ID: Record<string, TechIcon> = Object.fromEntries(
  techIcons.map((ic) => [ic.id, ic]),
);

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

/**
 * Draws crisp vector SVG brand icons (from techIcons.ts) inside translucent
 * frosted-glass medallions directly on the 3D card canvas.
 */
function drawIconRow(
  ctx: CanvasRenderingContext2D,
  iconIds: string[],
  startX: number,
  startY: number,
) {
  const box = 48;
  const gap = 12;
  iconIds.slice(0, 5).forEach((id, idx) => {
    const icon = ICON_BY_ID[id];
    if (!icon) return;
    const x = startX + idx * (box + gap);
    const y = startY;

    // Frosted icon medallion
    roundRect(ctx, x, y, box, box, 13);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Render SVG vector path centered inside the medallion
    try {
      const path2d = new Path2D(icon.path);
      const scale = 24 / (icon.viewBox || 24);
      ctx.save();
      ctx.translate(x + (box - 24) / 2, y + (box - 24) / 2);
      ctx.scale(scale, scale);
      ctx.fillStyle = icon.color === '#000000' ? '#ffffff' : icon.color;
      ctx.fill(path2d);
      ctx.restore();
    } catch {
      // Fallback initial if Path2D fails
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 16px Inter, sans-serif';
      ctx.fillText(icon.name.slice(0, 2), x + 13, y + 30);
    }
  });
}

function paintGlassCard(
  ctx: CanvasRenderingContext2D,
  tile: GalleryTile,
  img: HTMLImageElement | null,
  overVideo = false,
) {
  ctx.clearRect(0, 0, W, H);
  const pad = 10;
  const cw = W - pad * 2;
  const ch = H - pad * 2;
  const radius = 24;

  ctx.save();
  roundRect(ctx, pad, pad, cw, ch, radius);
  ctx.clip();

  if (overVideo) {
    const grad = ctx.createLinearGradient(0, pad, 0, pad + ch);
    grad.addColorStop(0, 'rgba(10, 11, 16, 0.12)');
    grad.addColorStop(0.55, 'rgba(10, 11, 16, 0.16)');
    grad.addColorStop(0.78, 'rgba(8, 9, 13, 0.82)');
    grad.addColorStop(1, 'rgba(8, 9, 13, 0.96)');
    ctx.fillStyle = grad;
    ctx.fillRect(pad, pad, cw, ch);
  } else if (img) {
    ctx.globalAlpha = 0.85;
    const ir = img.width / img.height;
    const cr = cw / ch;
    let dw = cw;
    let dh = ch;
    let dx = pad;
    let dy = pad;
    if (ir > cr) {
      dh = ch;
      dw = ch * ir;
      dx = pad - (dw - cw) / 2;
    } else {
      dw = cw;
      dh = cw / ir;
      dy = pad;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.globalAlpha = 1;

    const grad = ctx.createLinearGradient(0, pad, 0, pad + ch);
    grad.addColorStop(0, 'rgba(10, 11, 16, 0.22)');
    grad.addColorStop(0.55, 'rgba(10, 11, 16, 0.34)');
    grad.addColorStop(1, 'rgba(8, 9, 13, 0.90)');
    ctx.fillStyle = grad;
    ctx.fillRect(pad, pad, cw, ch);
  } else {
    const grad = ctx.createLinearGradient(pad, pad, pad + cw, pad + ch);
    grad.addColorStop(0, 'rgba(30, 32, 42, 0.72)');
    grad.addColorStop(0.5, 'rgba(16, 18, 24, 0.65)');
    grad.addColorStop(1, 'rgba(9, 10, 15, 0.76)');
    ctx.fillStyle = grad;
    ctx.fillRect(pad, pad, cw, ch);
  }

  // Subtle top diagonal frosted glass sheen
  const sheen = ctx.createLinearGradient(pad, pad, pad + cw * 0.7, pad + ch * 0.55);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.03)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(pad, pad, cw, ch);

  // Top-left frosted badge
  ctx.font = '600 14px Inter, Segoe UI, sans-serif';
  const bw = ctx.measureText(tile.badge).width + 26;
  roundRect(ctx, pad + 22, pad + 20, bw, 30, 15);
  ctx.fillStyle = 'rgba(10, 11, 16, 0.66)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = tile.accent;
  ctx.fillText(tile.badge, pad + 35, pad + 40);

  // Optional top-right duration / grade / impact pill
  if (tile.metaRight) {
    ctx.font = '500 14px Inter, Segoe UI, sans-serif';
    const mw = ctx.measureText(tile.metaRight).width + 24;
    const mx = pad + cw - 22 - mw;
    roundRect(ctx, mx, pad + 20, mw, 30, 15);
    ctx.fillStyle = 'rgba(10, 11, 16, 0.62)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#e4e4e7';
    ctx.fillText(tile.metaRight, mx + 12, pad + 40);
  }

  if (img || overVideo) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 26px Inter, Segoe UI, sans-serif';
    ctx.fillText(tile.title, pad + 24, pad + ch - 60, cw - 48);

    ctx.fillStyle = 'rgba(228, 228, 231, 0.85)';
    ctx.font = '400 16px Inter, Segoe UI, sans-serif';
    ctx.fillText(tile.subtitle, pad + 24, pad + ch - 28, cw - 48);
  } else {
    const hasIcons = Boolean(tile.iconIds && tile.iconIds.length > 0);
    let titleY = pad + 106;

    if (hasIcons && tile.iconIds) {
      drawIconRow(ctx, tile.iconIds, pad + 24, pad + 72);
      titleY = pad + 162;
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 30px Inter, Segoe UI, sans-serif';
    ctx.fillText(tile.title, pad + 24, titleY, cw - 48);

    if (!hasIcons) {
      ctx.fillStyle = tile.accent;
      ctx.font = '500 17px Inter, Segoe UI, sans-serif';
      ctx.fillText(tile.subtitle, pad + 24, titleY + 32, cw - 48);
    }

    ctx.fillStyle = 'rgba(212, 212, 216, 0.86)';
    ctx.font = '400 18px Inter, Segoe UI, sans-serif';
    const descY = hasIcons ? titleY + 34 : titleY + 66;
    const lines = wrapLines(ctx, tile.description, cw - 48, hasIcons ? 2 : 3);
    lines.forEach((line, idx) => {
      ctx.fillText(line, pad + 24, descY + idx * 28);
    });

    // Bottom glass chips
    let cx = pad + 24;
    const cy = pad + ch - 52;
    ctx.font = '500 14px Inter, Segoe UI, sans-serif';
    for (const chip of tile.chips.slice(0, 4)) {
      const tw = ctx.measureText(chip).width + 22;
      if (cx + tw > pad + cw - 20) break;
      roundRect(ctx, cx, cy, tw, 32, 16);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#f4f4f5';
      ctx.fillText(chip, cx + 11, cy + 21);
      cx += tw + 9;
    }
  }

  ctx.restore();

  // Translucent glass outer border
  roundRect(ctx, pad + 0.75, pad + 0.75, cw - 1.5, ch - 1.5, radius);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getGlassCardTexture(tile: GalleryTile): THREE.CanvasTexture {
  const existing = textureCache.get(tile.id);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  paintGlassCard(ctx, tile, null);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  textureCache.set(tile.id, tex);

  if (tile.texture) {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      paintGlassCard(ctx, tile, img);
      tex.needsUpdate = true;
    };
    img.src = tile.texture;
  }

  return tex;
}

const overlayCache = new Map<string, THREE.CanvasTexture>();

/** Card artwork without a picture, drawn on top of a playing screen recording. */
export function getVideoOverlayTexture(tile: GalleryTile): THREE.CanvasTexture {
  const existing = overlayCache.get(tile.id);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  paintGlassCard(canvas.getContext('2d')!, tile, null, true);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  overlayCache.set(tile.id, tex);
  return tex;
}
