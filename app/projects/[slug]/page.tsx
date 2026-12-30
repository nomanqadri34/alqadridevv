import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaArrowLeft, FaExternalLinkAlt, FaGithub, FaGooglePlay, FaCheckCircle } from 'react-icons/fa';
import { categoryLabels, getProject, projects } from '@/lib/data/projects';
import { site, absoluteUrl } from '@/lib/site';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, graph, projectSchema } from '@/lib/seo/jsonld';

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: `Project Not Found | ${site.name}` };

  return {
    title: `${project.title} — Case Study | ${site.name}`,
    description: project.description,
    alternates: { canonical: absoluteUrl(`/projects/${project.slug}`) },
    openGraph: {
      title: `${project.title} | ${site.brand}`,
      description: project.description,
      url: absoluteUrl(`/projects/${project.slug}`),
      images: [{ url: project.image, width: 1200, height: 750, alt: project.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} | ${site.name}`,
      description: project.description,
      images: [project.image],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const schema = graph(
    projectSchema(project),
    breadcrumbSchema([
      { name: 'Projects', path: '/#projects' },
      { name: project.title, path: `/projects/${project.slug}` },
    ]),
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-14 px-4 sm:px-6 lg:px-8">
      <JsonLd data={schema} />

      <div className="max-w-5xl mx-auto">
        <nav aria-label="Breadcrumb" className="mb-8">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 text-sm text-white hover:text-zinc-200 font-medium"
          >
            <FaArrowLeft /> Back to All Projects
          </Link>
        </nav>

        <header className="rounded-3xl bg-zinc-900/80 border border-white/10 p-6 sm:p-10 shadow-2xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-zinc-200 text-xs font-bold uppercase tracking-wider">
              {categoryLabels[project.category]}
            </span>
            {project.client && (
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-300 text-xs font-medium">
                Client: {project.client}
              </span>
            )}
            {project.platforms?.map((plat) => (
              <span
                key={plat}
                className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-300 text-xs font-semibold"
              >
                {plat}
              </span>
            ))}
          </div>

          <h1 className="text-2xl sm:text-4xl font-semibold text-white mb-4">{project.title}</h1>
          <p className="text-zinc-300 text-base sm:text-lg leading-relaxed mb-6">{project.description}</p>

          <div className="flex flex-wrap gap-2 mb-6">
            {project.tech.map((t) => (
              <span
                key={t}
                className="px-3 py-1 rounded-full bg-zinc-800 border border-white/10 text-xs font-semibold text-zinc-200"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-white hover:text-black text-black font-bold text-sm transition-transform hover:scale-105"
              >
                Visit Live Website <FaExternalLinkAlt className="text-xs" />
              </a>
            )}
            {project.links?.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
                  i === 0
                    ? 'bg-white text-black hover:bg-[#e0b988]'
                    : 'bg-zinc-800 text-zinc-100 border border-white/15 hover:bg-zinc-700'
                }`}
              >
                {l.href.includes('play.google.com') && <FaGooglePlay className="text-xs" aria-hidden="true" />}
                {l.label} <FaExternalLinkAlt className="text-[10px]" aria-hidden="true" />
              </a>
            ))}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-white/15 font-semibold text-sm"
              >
                <FaGithub /> Source / Profile
              </a>
            )}
          </div>
        </header>

        {/* Hero Screenshot / Video */}
        <div className="my-8 rounded-3xl overflow-hidden bg-zinc-900 border border-white/10 shadow-2xl">
          <div className="relative aspect-[16/10] w-full">
            <Image
              src={project.image}
              alt={project.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover object-top"
            />
          </div>
        </div>

        {project.apps && (
          <section aria-label="App recordings" className="my-12 grid grid-cols-1 sm:grid-cols-2 gap-10">
            {project.apps.map((a) => (
              <figure key={a.label} className="flex flex-col items-center text-center">
                <div className="w-full max-w-[280px] rounded-[2.6rem] bg-gradient-to-br from-[#e9cda4] via-[#3a2b1b] to-[#c79d68] p-[3px] shadow-[0_40px_80px_rgba(0,0,0,.8)]">
                  <div className="overflow-hidden rounded-[2.45rem] border-[6px] border-black bg-black">
                    <video
                      controls
                      muted
                      loop
                      playsInline
                      preload="none"
                      poster={a.poster}
                      aria-label={`${a.label} screen recording`}
                      className="block w-full aspect-[480/1052]"
                    >
                      <source src={a.video} type="video/mp4" />
                    </video>
                  </div>
                </div>
                <figcaption className="mt-6">
                  <h2 className="text-lg font-semibold text-white">{a.label}</h2>
                  <p className="mt-1.5 mx-auto max-w-xs text-sm text-zinc-400">{a.description}</p>
                </figcaption>
              </figure>
            ))}
          </section>
        )}

        {/* Detailed Case Study (if present) */}
        {project.caseStudy && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
            <section className="rounded-3xl bg-zinc-900/75 border border-white/10 p-6 sm:p-8">
              <h2 className="text-xl font-semibold text-white mb-3">Project Overview</h2>
              <p className="text-zinc-300 text-sm sm:text-base leading-relaxed mb-6">
                {project.caseStudy.overview}
              </p>
              <h3 className="text-lg font-semibold text-white mb-2">The Challenge</h3>
              <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
                {project.caseStudy.challenge}
              </p>
            </section>

            <section className="rounded-3xl bg-zinc-900/75 border border-white/10 p-6 sm:p-8">
              <h2 className="text-xl font-semibold text-white mb-3">Architecture & Solution</h2>
              <ul className="space-y-2.5 text-sm text-zinc-300 mb-6">
                {project.caseStudy.solution.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <FaCheckCircle className="text-white mt-1 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400 mb-2">Deliverables</h3>
              <div className="flex flex-wrap gap-2">
                {project.caseStudy.deliverables.map((d) => (
                  <span
                    key={d}
                    className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-zinc-200 text-xs font-semibold"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </section>
          </div>
        )}

        {project.video && (
          <section className="my-8 rounded-3xl bg-zinc-900/75 border border-white/10 p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Video Walkthrough</h2>
            <video
              controls
              preload="none"
              poster={project.image}
              className="w-full max-h-[480px] rounded-2xl bg-black object-contain"
            >
              <source src={project.video} type="video/mp4" />
            </video>
          </section>
        )}
      </div>
    </div>
  );
}

