import { projects, categoryLabels } from '@/lib/data/projects';
import { skillGroups } from '@/lib/data/content';
import { experiences, education } from '@/lib/data/experience';
import { research } from '@/lib/data/research';
import { site } from '@/lib/site';

/** Brand palette: the multicolour arc identity. */
export const PALETTE = ['#2775FF', '#16E0FF', '#8B5CF6', '#FF3DB8', '#FF893B', '#FFD166'];
export const accentOf = (i) => PALETTE[i % PALETTE.length];

/**
 * Each section is one ring of curved glass panels around the centre character.
 * radius / y are world units (1 unit ≈ 1 metre; the character is ~1.85 tall).
 */
export const SECTIONS = [
  { id: 'projects', label: 'Projects', radius: 9, y: 1.55, w: 2.5, h: 1.6 },
  { id: 'skills', label: 'Skills', radius: 8.2, y: 1.55, w: 2.3, h: 1.5 },
  { id: 'experience', label: 'Experience', radius: 8.6, y: 1.55, w: 2.5, h: 1.6 },
  { id: 'about', label: 'About', radius: 8, y: 1.55, w: 2.5, h: 1.6 },
  { id: 'connect', label: 'Connect', radius: 8, y: 1.55, w: 2.1, h: 1.35 },
];

const projectItems = projects.map((p, i) => ({
  id: `project-${p.slug}`,
  section: 'projects',
  kind: 'project',
  accent: accentOf(i),
  eyebrow: categoryLabels[p.category] || 'Project',
  title: p.title,
  description: p.description,
  tags: p.tech,
  image: p.image,
  project: p,
}));

const skillItems = skillGroups.map((g, i) => ({
  id: `skills-${i}`,
  section: 'skills',
  kind: 'skill',
  accent: accentOf(i + 1),
  eyebrow: 'Skill group',
  title: g.title,
  description: g.items.join(' · '),
  tags: g.items,
}));

const experienceItems = experiences.map((e, i) => ({
  id: `exp-${i}`,
  section: 'experience',
  kind: 'experience',
  accent: accentOf(i + 2),
  eyebrow: e.duration,
  title: e.title,
  subtitle: e.company,
  description: e.responsibilities.slice(0, 2).join('. ') + '.',
  tags: [e.type, e.location],
  experience: e,
}));

const aboutItems = [
  {
    id: 'about-me',
    section: 'about',
    kind: 'about',
    accent: PALETTE[1],
    eyebrow: 'About me',
    title: site.name,
    subtitle: 'Software Engineer · Full-Stack · App Developer · Researcher',
    description: `Full Stack Developer at Alanxa AI, based in ${site.location.city}. I build web platforms, Flutter apps and AI tooling end to end.`,
    tags: ['MCA, Jamia Hamdard', 'New Delhi'],
    image: '/assets/noman-profile-cutout.webp',
  },
  {
    id: 'about-education',
    section: 'about',
    kind: 'education',
    accent: PALETTE[5],
    eyebrow: 'Education',
    title: education[0].degree,
    subtitle: education[0].institute,
    description: education.map((e) => `${e.degree} — ${e.year}`).join(' · '),
    tags: education.map((e) => e.year),
    education,
  },
  {
    id: 'about-research',
    section: 'about',
    kind: 'research',
    accent: PALETTE[2],
    eyebrow: `Research · ${research.journalShort} ${research.period}`,
    title: research.shortTitle,
    description: research.highlights.map((h) => `${h.value} ${h.label}`).join(' · '),
    tags: [research.paperId, `DOI ${research.doi}`],
    research,
  },
];

const connectItems = [
  { id: 'connect-form', kind: 'contact', eyebrow: 'Message', title: 'Send a message', description: 'Tell me about your project or role.', action: { type: 'form' } },
  { id: 'connect-email', kind: 'link', eyebrow: 'Email', title: site.email, description: 'Write to me directly.', action: { type: 'href', href: `mailto:${site.email}` } },
  { id: 'connect-linkedin', kind: 'link', eyebrow: 'LinkedIn', title: 'LinkedIn profile', description: 'Experience, posts and recommendations.', action: { type: 'href', href: site.socials.linkedin, external: true } },
  { id: 'connect-github', kind: 'link', eyebrow: 'GitHub', title: 'github.com/nomanqadri34', description: 'Source code of my projects.', action: { type: 'href', href: site.socials.github, external: true } },
  { id: 'connect-resume', kind: 'link', eyebrow: 'Resume', title: 'Download my CV', description: 'PDF résumé with full details.', action: { type: 'href', href: site.cv, external: true } },
  { id: 'connect-whatsapp', kind: 'link', eyebrow: 'WhatsApp', title: site.phoneDisplay, description: 'Quick chat on WhatsApp.', action: { type: 'href', href: site.whatsapp, external: true } },
].map((c, i) => ({ ...c, section: 'connect', accent: accentOf(i + 3), tags: [] }));

/* Fillers keep every column of the wall complete (3 panels per column). They are real actions, not decoration. */
const fillers = {
  projects: { id: 'projects-all', kind: 'link', eyebrow: 'All projects', title: 'See every project', description: 'Open Quick view for the full list with links.', tags: [], action: { type: 'quick' } },
  experience: { id: 'exp-all', kind: 'link', eyebrow: 'Timeline', title: 'Full experience & education', description: 'Responsibilities, achievements and certificates.', tags: [], action: { type: 'href', href: '/#experience' } },
};

export const ROWS = 3;
const grouped = [
  ['projects', projectItems],
  ['skills', skillItems],
  ['experience', experienceItems],
  ['about', aboutItems],
  ['connect', connectItems],
].flatMap(([sid, list]) => {
  const out = [...list];
  if (out.length % ROWS && fillers[sid]) out.push({ ...fillers[sid], section: sid, accent: PALETTE[4] });
  return out;
});

/* Row order inside a column: eye level first, then top, then bottom. */
const ROW_ORDER = [1, 2, 0];
export const ITEMS = grouped.map((it, i) => ({ ...it, col: Math.floor(i / ROWS), row: ROW_ORDER[i % ROWS] }));

/* Cylinder wall geometry (world units ≈ metres). */
export const WALL = (() => {
  const cols = Math.ceil(ITEMS.length / ROWS);
  const w = 3.0;
  const h = 1.7;
  const gapX = 0.16;
  const gapY = 0.16;
  const colStep = (Math.PI * 2) / cols;
  const radius = (w + gapX) / colStep;
  const rowY = [0, 1, 2].map((r) => 0.3 + h / 2 + r * (h + gapY));
  return { cols, w, h, colStep, radius, rowY, top: rowY[2] + h / 2 + 0.3 };
})();

/** Items grouped by section, each with its index inside the ring. */
export const RINGS = SECTIONS.map((s) => ({ ...s, items: ITEMS.filter((it) => it.section === s.id) }));

export const sectionIndexOf = (globalIndex) => SECTIONS.findIndex((s) => s.id === ITEMS[globalIndex].section);
export const localIndexOf = (globalIndex) => {
  const it = ITEMS[globalIndex];
  return RINGS.find((r) => r.id === it.section).items.indexOf(it);
};
export const firstIndexOf = (sectionId) => ITEMS.findIndex((it) => it.section === sectionId);
