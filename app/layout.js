import './globals.css';
import ClientLayout from '@/components/ClientLayout';
import { fontVars } from './fonts';
import JsonLd from '@/components/seo/JsonLd';
import { site, absoluteUrl } from '@/lib/site';
import { graph, personSchema, professionalServiceSchema, scholarlyArticleSchema, websiteSchema } from '@/lib/seo/jsonld';

export const metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'Mohd Noman Qadri | Full Stack, Flutter, 3D Web, AI/ML & DevOps Developer',
    template: '%s | Mohd Noman Qadri',
  },
  description:
    'Hire Mohd Noman Qadri — Senior Full Stack Developer (MERN, Next.js, TypeScript), Flutter Mobile App Developer, Three.js 3D Web Specialist, AI/ML & RAG Researcher (IJSAT), and DevOps Engineer based in Delhi NCR.',
  keywords: [
    'Mohd Noman Qadri',
    'Al Qadri Dev',
    'Full Stack Developer Delhi',
    'Next.js Developer India',
    'Flutter App Developer',
    'Three.js 3D Web Developer',
    'React Three Fiber Portfolio',
    'AI ML RAG Developer',
    'DevOps Engineer Docker Redis',
    'MERN Stack Developer Delhi',
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: {
    canonical: absoluteUrl('/'),
  },
  icons: {
    icon: '/assets/favicon1.png',
    shortcut: '/assets/favicon1.png',
    apple: '/assets/favicon1.png',
  },
  openGraph: {
    title: 'Mohd Noman Qadri | Portfolio — Full Stack, Flutter, AI/ML & DevOps',
    description:
      'Portfolio of Mohd Noman Qadri — Full Stack (MERN/Next.js), Flutter apps (Hamaal), Three.js 3D web, DevOps & published IJSAT AI/RAG research.',
    url: site.url,
    siteName: site.brand,
    images: [
      {
        url: '/assets/noman-3d-portrait.jpg',
        width: 960,
        height: 1280,
        alt: 'Mohd Noman Qadri — Stylized 3D Developer Portrait',
      },
    ],
    locale: site.locale,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mohd Noman Qadri | Full Stack, Flutter, 3D Web & AI/ML Developer',
    description:
      'Explore the portfolio, client case studies (PJ Bite, Hamaal, Love & Parampara), and IJSAT published AI/RAG research paper.',
    images: ['/assets/noman-3d-portrait.jpg'],
  },
};

export default function RootLayout({ children }) {
  const schema = graph(
    personSchema(),
    websiteSchema(),
    professionalServiceSchema(),
    scholarlyArticleSchema(),
  );

  return (
    <html lang="en" className={fontVars}>
      <head>
        <JsonLd data={schema} />
      </head>
      <body className="bg-black text-zinc-100 font-sans antialiased">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
