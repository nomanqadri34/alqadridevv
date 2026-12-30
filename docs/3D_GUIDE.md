# 3D Pipeline, Model Compression & Deployment Guide

## 1. Install Commands

```bash
# Core 3D, Scroll & Validation Runtime
npm install three @react-three/fiber @react-three/drei @react-three/postprocessing postprocessing gsap @gsap/react lenis zustand zod maath

# TypeScript & GLTF Compression CLI
npm install -D typescript @types/react @types/react-dom @types/node @types/three @gltf-transform/cli
```

---

## 2. Compressing GLB Models (`gltf-transform`)

Whenever you export a rigged or sculpted `.glb` model from Blender / ReadyPlayerMe (for example `raw-avatar.glb`), run the following `gltf-transform` commands to compress geometry with **Meshopt / Draco** and convert textures to **WebP / KTX2**:

```bash
# Option A — One-step optimize with Meshopt + 1024px WebP textures (recommended for web)
npx @gltf-transform/cli optimize raw-avatar.glb public/models/avatar.glb \
  --compress meshopt \
  --texture-compress webp \
  --texture-size 1024

# Option B — Draco geometry compression + WebP textures
npx @gltf-transform/cli draco raw-avatar.glb public/models/avatar-draco.glb
npx @gltf-transform/cli webp public/models/avatar-draco.glb public/models/avatar.glb

# Option C — KTX2 GPU-compressed textures (requires BasisU / toktx installed)
npx @gltf-transform/cli etc1s raw-avatar.glb public/models/avatar-ktx2.glb --quality 128

# Inspect final draw calls, triangle count, and VRAM footprint
npx @gltf-transform/cli inspect public/models/avatar.glb
```

To switch the Hero and About islands from the 360° stylized portrait sculpture to your rigged GLB file, set `avatarModel: '/models/avatar.glb'` in `lib/site.ts`.

---

## 3. Regenerating Optimized WebP Textures & Extruded 3D SVG Icons

```bash
# Regenerate 3D extruded tech icon SVG paths (lib/data/techIcons.ts)
node scripts/gen-icons.mjs

# Resize and compress project/portrait/certificate textures to WebP
node scripts/optimize-images.mjs
```

---

## 4. Vercel Deployment Notes

1. **Environment Variables** (in Vercel Project Settings → Environment Variables):
   - `MONGODB_URI` — MongoDB Atlas connection string (for Blog & Auth APIs)
   - `JWT_SECRET` — Secret key for admin authentication
   - `EMAIL_USER` — Gmail address used by Nodemailer (`/api/contact` and `/api/auth/request-otp`)
   - `EMAIL_PASSWORD` — Gmail App Password
   - `SENDER_EMAIL` — Destination inbox for contact form notifications (defaults to `nomanqadri@alqadridev.in`)
2. **Immutable Asset Caching**:
   - `next.config.mjs` serves `/textures/*` and `/models/*` with `Cache-Control: public, max-age=31536000, immutable` on Vercel's Edge CDN.
3. **Build Command**: `npm run build` (Next.js App Router pre-renders `/`, `/research`, `/projects/[slug]`, `/sitemap.xml`, and `/robots.txt`).

---

## 5. Lighthouse 90+ Verification Checklist

- [x] **LCP < 2.5s**: The Hero 360° portrait (`Portrait360Viewer.tsx`) uses `next/image` with `priority` and an optimized 26 KB WebP image (`/assets/noman-3d-portrait.webp`). The WebGL `<Canvas>` is deferred via `requestIdleCallback` in `SceneLoader.tsx` so it never blocks first paint.
- [x] **CLS < 0.1**: All images specify explicit dimensions or `aspect-*` containers; Google Fonts load via `next/font/google` with `display: 'swap'` instead of render-blocking `@import`.
- [x] **Mobile / Low-End Fallback**: `lib/three/detectTier.ts` automatically selects `'simple'` mode on mobile/coarse-pointer devices, low-core/low-RAM devices, Save-Data connections, and `prefers-reduced-motion: reduce`.
- [x] **Accessibility**: Sticky navbar provides a one-click **"3D Mode / Simple View"** toggle, keyboard focus rings, skip-to-content link, and semantic headings (`h1` -> `h2` -> `h3`).
- [x] **SEO**: All content lives in semantic SSR HTML; JSON-LD `@graph` (`Person`, `ProfessionalService`, `WebSite`, `ScholarlyArticle`, `BreadcrumbList`, `SoftwareApplication`) is rendered in the server HTML; `/sitemap.xml` and `/robots.txt` are generated automatically.

