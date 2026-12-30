import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  transpilePackages: ['three'],
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // Keeps links to the previous CV and the removed pages working.
  redirects: async () => [
    { source: '/assets/CV2.pdf', destination: '/assets/Mohd-Noman-Qadri-Resume.pdf', permanent: false },
    { source: '/team-member', destination: '/about', permanent: false },
    { source: '/sitemap-page', destination: '/', permanent: false },
  ],
  headers: async () => [
    {
      source: '/textures/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
    {
      source: '/models/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
  ],
};

export default nextConfig;
