import Link from 'next/link';
import { projects } from '@/lib/data/projects';
import { skillGroups } from '@/lib/data/content';
import { experiences, education } from '@/lib/data/experience';
import { research } from '@/lib/data/research';
import { site } from '@/lib/site';

/**
 * The whole portfolio as plain semantic HTML. Rendered visually hidden behind the 3D scene
 * (search engines and screen readers), visibly as the no-WebGL fallback and in "Quick view".
 */
export default function SeoContent({ visible = false, headingLevel = 1 }) {
  const H = `h${headingLevel}`;
  const H2 = `h${headingLevel + 1}`;
  const H3 = `h${headingLevel + 2}`;
  const sec = visible ? 'mt-10' : '';
  const card = visible ? 'rounded-2xl border border-white/10 bg-white/[0.04] p-5' : '';
  return (
    <div className={visible ? 'text-zinc-200' : 'sr-only'}>
      <header>
        <H className={visible ? 'text-3xl font-bold text-white' : ''}>{site.name} — Software Engineer, Full-Stack &amp; App Developer, Researcher</H>
        <p className={visible ? 'mt-2 text-zinc-400' : ''}>
          Full Stack Developer at Alanxa AI, based in {site.location.city}, India. MCA at Jamia Hamdard University (2025 - 2027).
        </p>
      </header>

      <section className={sec} aria-labelledby="seo-projects">
        <H2 id="seo-projects" className={visible ? 'text-xl font-semibold text-white' : ''}>Projects</H2>
        <ul className={visible ? 'mt-4 grid gap-3 sm:grid-cols-2' : ''}>
          {projects.map((p) => (
            <li key={p.slug} className={card}>
              <H3 className={visible ? 'font-semibold text-white' : ''}>
                <Link href={`/projects/${p.slug}`} className={visible ? 'hover:underline' : ''}>{p.title}</Link>
              </H3>
              <p className={visible ? 'mt-1 text-sm text-zinc-400' : ''}>{p.description}</p>
              <p className={visible ? 'mt-2 text-xs text-zinc-500' : ''}>{p.tech.join(', ')}</p>
              <p className={visible ? 'mt-2 flex gap-4 text-sm' : ''}>
                {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className={visible ? 'text-sky-300 hover:underline' : ''}>Live website</a>}{' '}
                {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className={visible ? 'text-sky-300 hover:underline' : ''}>Source code</a>}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className={sec} aria-labelledby="seo-experience">
        <H2 id="seo-experience" className={visible ? 'text-xl font-semibold text-white' : ''}>Experience</H2>
        <ul className={visible ? 'mt-4 space-y-3' : ''}>
          {experiences.map((e) => (
            <li key={e.company + e.duration} className={card}>
              <H3 className={visible ? 'font-semibold text-white' : ''}>{e.title} — {e.company}</H3>
              <p className={visible ? 'text-sm text-zinc-500' : ''}>{e.duration} · {e.type} · {e.location}</p>
              <ul className={visible ? 'mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-400' : ''}>
                {e.responsibilities.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className={sec} aria-labelledby="seo-skills">
        <H2 id="seo-skills" className={visible ? 'text-xl font-semibold text-white' : ''}>Skills</H2>
        <ul className={visible ? 'mt-4 grid gap-3 sm:grid-cols-2' : ''}>
          {skillGroups.map((g) => (
            <li key={g.title} className={card}>
              <H3 className={visible ? 'font-semibold text-white' : ''}>{g.title}</H3>
              <p className={visible ? 'mt-1 text-sm text-zinc-400' : ''}>{g.items.join(', ')}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={sec} aria-labelledby="seo-research">
        <H2 id="seo-research" className={visible ? 'text-xl font-semibold text-white' : ''}>Research</H2>
        <div className={card + (visible ? ' mt-4' : '')}>
          <H3 className={visible ? 'font-semibold text-white' : ''}>
            <Link href="/#research" className={visible ? 'hover:underline' : ''}>{research.title}</Link>
          </H3>
          <p className={visible ? 'mt-1 text-sm text-zinc-400' : ''}>{research.journal}, {research.period}. DOI <a href={research.doiUrl} className={visible ? 'text-sky-300 hover:underline' : ''}>{research.doi}</a></p>
        </div>
      </section>

      <section className={sec} aria-labelledby="seo-education">
        <H2 id="seo-education" className={visible ? 'text-xl font-semibold text-white' : ''}>Education</H2>
        <ul className={visible ? 'mt-4 space-y-2 text-sm text-zinc-400' : ''}>
          {education.map((e) => <li key={e.degree}>{e.degree}, {e.institute} ({e.year}) — {e.grade}</li>)}
        </ul>
      </section>

      <section className={sec} aria-labelledby="seo-contact">
        <H2 id="seo-contact" className={visible ? 'text-xl font-semibold text-white' : ''}>Contact</H2>
        <ul className={visible ? 'mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm' : ''}>
          <li><a href={`mailto:${site.email}`} className={visible ? 'text-sky-300 hover:underline' : ''}>{site.email}</a></li>
          <li><a href={site.whatsapp} className={visible ? 'text-sky-300 hover:underline' : ''}>WhatsApp {site.phoneDisplay}</a></li>
          <li><a href={site.socials.linkedin} className={visible ? 'text-sky-300 hover:underline' : ''}>LinkedIn</a></li>
          <li><a href={site.socials.github} className={visible ? 'text-sky-300 hover:underline' : ''}>GitHub</a></li>
          <li><a href={site.cv} className={visible ? 'text-sky-300 hover:underline' : ''}>Resume (PDF)</a></li>
          <li><Link href="/contact" className={visible ? 'text-sky-300 hover:underline' : ''}>Contact page</Link></li>
        </ul>
      </section>
    </div>
  );
}
