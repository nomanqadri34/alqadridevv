import { site, absoluteUrl } from '@/lib/site';
import { research } from '@/lib/data/research';
import type { Project } from '@/lib/data/projects';

const personId = `${site.url}/#person`;
const websiteId = `${site.url}/#website`;
const serviceId = `${site.url}/#service`;

export const personSchema = () => ({
  '@type': 'Person',
  '@id': personId,
  name: site.name,
  alternateName: site.brand,
  url: site.url,
  image: absoluteUrl(site.portrait),
  email: `mailto:${site.email}`,
  telephone: site.phone,
  jobTitle: site.jobTitles,
  worksFor: { '@type': 'Organization', name: 'Alanxa AI', url: 'https://www.alanxa.ai' },
  address: {
    '@type': 'PostalAddress',
    addressLocality: site.location.city,
    addressRegion: site.location.region,
    addressCountry: site.location.country,
  },
  knowsAbout: [
    'Full Stack Development', 'MERN Stack', 'Next.js', 'Flutter', 'Node.js', 'TypeScript', 'Python',
    'Machine Learning', 'Retrieval-Augmented Generation', 'AI Agents', 'DevOps', 'Docker', 'Redis',
    'Three.js', 'React Three Fiber', 'SEO', 'Digital Marketing',
  ],
  sameAs: Object.values(site.socials),
});

export const websiteSchema = () => ({
  '@type': 'WebSite',
  '@id': websiteId,
  url: site.url,
  name: site.brand,
  description: 'Portfolio of Mohd Noman Qadri — Full Stack, Mobile, AI/ML, DevOps & 3D web developer.',
  publisher: { '@id': personId },
  inLanguage: 'en',
});

export const professionalServiceSchema = () => ({
  '@type': 'ProfessionalService',
  '@id': serviceId,
  name: `${site.brand} — ${site.name}`,
  url: site.url,
  image: absoluteUrl(site.logo),
  logo: absoluteUrl(site.logo),
  telephone: site.phone,
  email: site.email,
  priceRange: '₹₹',
  founder: { '@id': personId },
  address: {
    '@type': 'PostalAddress',
    addressLocality: site.location.city,
    addressRegion: site.location.region,
    addressCountry: site.location.country,
  },
  areaServed: ['IN', 'Worldwide'],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Development services',
    itemListElement: [
      'Web Development', 'Mobile App Development', '3D Web Development', 'SEO & Digital Marketing',
      'AI Agents & ML Apps', 'DevOps & Cloud',
    ].map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
  },
});

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    item: absoluteUrl(it.path),
  })),
});

export const scholarlyArticleSchema = () => ({
  '@type': 'ScholarlyArticle',
  headline: research.title,
  name: research.title,
  author: { '@id': personId, '@type': 'Person', name: site.name },
  datePublished: research.datePublished,
  abstract: research.abstract,
  keywords: research.keywords.join(', '),
  identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: research.doi },
  sameAs: [research.doiUrl, research.url],
  url: absoluteUrl('/#research'),
  image: absoluteUrl(research.certificate),
  license: 'https://creativecommons.org/licenses/by-sa/4.0/',
  isPartOf: {
    '@type': 'PublicationIssue',
    issueNumber: research.issue,
    isPartOf: {
      '@type': 'PublicationVolume',
      volumeNumber: research.volume,
      isPartOf: { '@type': 'Periodical', name: research.journal, issn: research.issn },
    },
  },
});

export const projectSchema = (p: Project) => ({
  '@type': p.category === 'mobile' ? 'SoftwareApplication' : 'CreativeWork',
  name: p.title,
  description: p.description,
  image: absoluteUrl(p.image),
  url: absoluteUrl(`/projects/${p.slug}`),
  creator: { '@id': personId },
  keywords: p.tech.join(', '),
  ...(p.category === 'mobile' ? { applicationCategory: 'BusinessApplication', operatingSystem: 'Android, iOS' } : {}),
  ...(p.liveUrl ? { sameAs: p.liveUrl } : p.links ? { sameAs: p.links.filter((l) => l.href.includes('play.google.com')).map((l) => l.href) } : {}),
});

/** Wraps nodes in a single @graph document. */
export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });

