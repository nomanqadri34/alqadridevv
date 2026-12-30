import * as THREE from 'three';
import { PALETTE } from './items';

const imageCache = new Map();
export function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = encodeURI(src);
      }),
    );
  }
  return imageCache.get(src);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx, text, maxW, maxLines) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines) break;
    } else line = t;
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(`${last}…`).width > maxW && last.length) last = last.slice(0, -1);
    lines[maxLines - 1] = `${last.trimEnd()}…`;
  }
  return lines;
}

const fontFamily = () =>
  (typeof document !== 'undefined' && getComputedStyle(document.body).fontFamily) || 'Inter, system-ui, sans-serif';

/**
 * Paints one glass panel (frosted fill, gradient rim, media, text) into a CanvasTexture.
 * The panel geometry is curved; the canvas maps across it 1:1.
 */
export async function makeCardTexture(item, { width = 768, aspect = 1.6 } = {}) {
  const W = width;
  const H = Math.round(W / aspect);
  const s = W / 768;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const ff = fontFamily();
  const pad = 26 * s;
  const r = 30 * s;

  // frosted glass body
  const body = ctx.createLinearGradient(0, 0, W, H);
  body.addColorStop(0, 'rgba(16,30,52,0.8)');
  body.addColorStop(0.5, 'rgba(6,10,20,0.88)');
  body.addColorStop(1, 'rgba(10,36,46,0.8)');
  roundRect(ctx, 4 * s, 4 * s, W - 8 * s, H - 8 * s, r);
  ctx.fillStyle = body;
  ctx.fill();
  // top sheen
  const sheen = ctx.createLinearGradient(0, 0, 0, H * 0.5);
  sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fill();

  // luminous gradient rim with glow
  const rim = ctx.createLinearGradient(0, 0, W, H);
  PALETTE.forEach((col, i) => rim.addColorStop(i / (PALETTE.length - 1), col));
  ctx.save();
  ctx.shadowColor = item.accent;
  ctx.shadowBlur = 18 * s;
  ctx.lineWidth = 3.2 * s;
  ctx.strokeStyle = rim;
  roundRect(ctx, 4 * s, 4 * s, W - 8 * s, H - 8 * s, r);
  ctx.stroke();
  ctx.restore();

  let textTop = pad + 6 * s;
  const img = await loadImage(item.image);
  if (img && item.kind === 'project') {
    // full-bleed screenshot panel with the title over a dark fade
    ctx.save();
    roundRect(ctx, 4 * s, 4 * s, W - 8 * s, H - 8 * s, r);
    ctx.clip();
    const sc = Math.max(W / img.width, H / img.height);
    ctx.drawImage(img, (W - img.width * sc) / 2, 0, img.width * sc, img.height * sc);
    const fade = ctx.createLinearGradient(0, H * 0.45, 0, H);
    fade.addColorStop(0, 'rgba(4,7,13,0)');
    fade.addColorStop(1, 'rgba(4,7,13,0.92)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    ctx.save();
    ctx.lineWidth = 3 * s;
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    roundRect(ctx, 4 * s, 4 * s, W - 8 * s, H - 8 * s, r);
    ctx.stroke();
    ctx.restore();
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = '#F8FAFF';
    ctx.font = `700 ${30 * s}px ${ff}`;
    ctx.fillText(wrap(ctx, item.title, W - pad * 2, 1)[0] || '', pad, H - pad - 4 * s);
    ctx.fillStyle = 'rgba(22,224,255,0.95)';
    ctx.font = `600 ${16 * s}px ${ff}`;
    ctx.fillText(String(item.eyebrow || '').toUpperCase(), pad, H - pad - 44 * s);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }
  if (img) {
    const ih = H * 0.5;
    const iw = W - pad * 2;
    ctx.save();
    roundRect(ctx, pad, pad, iw, ih, 18 * s);
    ctx.clip();
    const sc = Math.max(iw / img.width, ih / img.height);
    const dw = img.width * sc;
    const dh = img.height * sc;
    ctx.drawImage(img, pad + (iw - dw) / 2, pad + (ih - dh) * (item.kind === 'about' ? 0.15 : 0), dw, dh);
    const fade = ctx.createLinearGradient(0, pad + ih * 0.55, 0, pad + ih);
    fade.addColorStop(0, 'rgba(7,11,25,0)');
    fade.addColorStop(1, 'rgba(7,11,25,0.55)');
    ctx.fillStyle = fade;
    ctx.fillRect(pad, pad, iw, ih);
    ctx.restore();
    textTop = pad + ih + 22 * s;
  }

  const maxW = W - pad * 2;
  ctx.textBaseline = 'top';
  ctx.fillStyle = item.accent;
  ctx.font = `600 ${17 * s}px ${ff}`;
  ctx.fillText(String(item.eyebrow || '').toUpperCase().slice(0, 60), pad, textTop);
  textTop += 28 * s;

  ctx.fillStyle = '#F8FAFF';
  const big = !img;
  ctx.font = `700 ${(big ? 40 : 32) * s}px ${ff}`;
  for (const line of wrap(ctx, item.title, maxW, big ? 2 : 1)) {
    ctx.fillText(line, pad, textTop);
    textTop += (big ? 48 : 40) * s;
  }
  if (item.subtitle) {
    ctx.fillStyle = 'rgba(169,200,255,0.9)';
    ctx.font = `500 ${21 * s}px ${ff}`;
    ctx.fillText(wrap(ctx, item.subtitle, maxW, 1)[0] || '', pad, textTop);
    textTop += 32 * s;
  }
  ctx.fillStyle = 'rgba(226,232,255,0.78)';
  ctx.font = `400 ${19 * s}px ${ff}`;
  const room = Math.max(1, Math.floor((H - textTop - (item.tags?.length ? 58 : 24) * s) / (27 * s)));
  for (const line of wrap(ctx, item.description, maxW, Math.min(room, big ? 5 : 2))) {
    ctx.fillText(line, pad, textTop);
    textTop += 27 * s;
  }

  // tech chips
  if (item.tags?.length) {
    let x = pad;
    const y = H - pad - 34 * s;
    ctx.font = `500 ${16 * s}px ${ff}`;
    for (const t of item.tags.slice(0, 5)) {
      const tw = ctx.measureText(t).width + 26 * s;
      if (x + tw > W - pad) break;
      roundRect(ctx, x, y, tw, 34 * s, 17 * s);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1.2 * s;
      ctx.stroke();
      ctx.fillStyle = '#E6ECFF';
      ctx.fillText(t, x + 13 * s, y + 8 * s);
      x += tw + 10 * s;
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

/** Curved panel: a slice of a cylinder of `radius`, centred on -Z, facing the centre. */
export function curvedPanelGeometry(w, h, radius, segments = 24) {
  const span = w / radius;
  const g = new THREE.PlaneGeometry(w, h, segments, 1);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = (pos.getX(i) / w) * span;
    pos.setX(i, Math.sin(a) * radius);
    pos.setZ(i, -Math.cos(a) * radius);
  }
  g.computeVertexNormals();
  return g;
}
