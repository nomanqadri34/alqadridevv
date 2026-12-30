/**
 * Single source of truth for brand / SEO / contact data.
 * Everything that appears in JSON-LD, metadata and the UI reads from here.
 */
export const site = {
  name: 'Mohd Noman Qadri',
  brand: 'Al Qadri Dev',
  url: 'https://alqadridev.in',
  locale: 'en_US',
  email: 'nomanqadri@alqadridev.in',
  phone: '+916392525639',
  phoneDisplay: '+91 6392525639',
  whatsapp: 'https://wa.me/916392525639',
  location: { city: 'New Delhi', region: 'Delhi NCR', country: 'IN' },
  cv: '/assets/Mohd-Noman-Qadri-Resume.pdf',
  portrait: '/assets/noman-3d-portrait.jpg',
  photo: '/assets/noman-portrait-original.jpg',
  logo: '/assets/logo3.png',
  jobTitles: [
    'Full Stack Developer',
    'Mobile App Developer (Flutter)',
    'AI/ML Engineer',
    'DevOps Engineer',
    '3D Web Developer',
  ],
  socials: {
    github: 'https://github.com/nomanqadri34',
    linkedin: 'https://linkedin.com/in/nomanqadri34',
    twitter: 'https://twitter.com/nomanqadri34',
    instagram: 'https://instagram.com/noman_qadri_',
  },
  /**
   * Path to a rigged avatar GLB (e.g. '/models/avatar.glb').
   * Leave `null` to use the 360° holographic portrait instead.
   * When you add a model, compress it first (see docs/3D_GUIDE.md).
   */
  avatarModel: null as string | null,
} as const;

export const absoluteUrl = (path = '/') => new URL(path, site.url).toString();

