'use client';
import dynamic from 'next/dynamic';

/** The 3D universe is client-only (WebGL); the server renders SeoContent instead. */
const Universe = dynamic(() => import('./Universe'), {
  ssr: false,
  loading: () => <div className="fixed inset-0 bg-[#04070d]" />,
});

export default function UniverseLoader() {
  return <Universe />;
}
