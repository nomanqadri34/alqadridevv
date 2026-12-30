'use client';
import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { FaAward, FaBookOpen, FaCheck, FaExternalLinkAlt, FaQuoteRight, FaRegCopy } from 'react-icons/fa';
import { research } from '@/lib/data/research';
import { usePrefersReducedMotion } from '../services/usePrefersReducedMotion';
import { Corner, Lane } from './journey/Stage';

const contributions = [
  {
    title: 'Leakage-mitigated ML pipeline',
    text: 'TF-IDF + Random Forest trained on a balanced subset from 50,000 GitHub issue records, achieving a cross-validated F1-score of 0.787 with heuristic label-generating keywords stripped.',
  },
  {
    title: 'Interactive RAG engine',
    text: 'Qdrant vector storage enabling natural-language querying over repositories alongside 14 static vulnerability and code-smell parsing rules.',
  },
  {
    title: 'Dual-level risk scoring',
    text: 'Combines file-level ML predictions with empirical repository-level commit metrics.',
  },
];

const bibtex = `@article{Qadri2026HybridRAG,
  author  = {Mohd Noman Qadri},
  title   = {${research.title}},
  journal = {${research.journal}},
  volume  = {${research.volume}},
  number  = {${research.issue}},
  year    = {2026},
  month   = {sep},
  issn    = {${research.issn}},
  doi     = {${research.doi}},
  url     = {${research.url}}
}`;

const ghost =
  'inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 hover:border-white/40 text-zinc-200 text-xs font-medium transition-colors';

/** The certificate turns to face the reader as it scrolls in, then leans toward the mouse. */
function Certificate3D() {
  const ref = useRef(null);
  const calm = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 1', 'center 0.55'] });
  const turn = useTransform(scrollYProgress, [0, 1], [-48, -8]);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spring = { stiffness: 140, damping: 20 };
  const rotateY = useSpring(useTransform(() => turn.get() + mx.get() * 16), spring);
  const rotateX = useSpring(useTransform(() => my.get() * -12), spring);
  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      ref={ref}
      className="[perspective:1200px] py-4"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={reset}
    >
      <motion.a
        href={research.certificate}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open the full publication certificate"
        style={calm ? undefined : { rotateX, rotateY }}
        className="relative block [transform-style:preserve-3d]"
      >
        <span aria-hidden="true" className="absolute inset-0 rounded-2xl border border-[#d8b48a]/25 bg-[#17140f] [transform:translate3d(18px,18px,-70px)]" />
        <span aria-hidden="true" className="absolute inset-0 rounded-2xl border border-[#d8b48a]/40 bg-[#1d1912] [transform:translate3d(9px,9px,-35px)]" />
        <span className="relative block aspect-[1.414/1] rounded-2xl overflow-hidden bg-white border border-white/20 shadow-[0_30px_70px_rgba(0,0,0,.6)]">
          <Image
            src={research.certificate}
            alt={research.certificateAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 500px"
            className="object-contain"
          />
        </span>
      </motion.a>
    </div>
  );
}

function Citation() {
  const [status, setStatus] = useState('Copy');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(bibtex);
      setStatus('Copied');
    } catch {
      setStatus('Select text to copy');
    }
    setTimeout(() => setStatus('Copy'), 2000);
  };

  return (
    <div id="citation" className="scroll-mt-28 min-w-0">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h3 className="text-lg font-semibold text-white">Cite this paper (BibTeX)</h3>
        <button type="button" onClick={copy} className={ghost}>
          {status === 'Copied' ? <FaCheck aria-hidden="true" /> : <FaRegCopy aria-hidden="true" />}
          <span aria-live="polite">{status}</span>
        </button>
      </div>
      <pre
        tabIndex={0}
        className="p-5 rounded-2xl bg-black/60 border border-white/10 text-xs leading-relaxed text-zinc-300 font-mono whitespace-pre-wrap break-words"
      >
        {bibtex}
      </pre>
    </div>
  );
}

export default function ResearchSection() {
  return (
    <section
      id="research"
      aria-label="Published Research"
      className="relative scroll-mt-12 py-24 px-4 sm:px-6 lg:px-8 border-b border-white/[0.06] overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 space-y-5" data-unfold>
            <Corner kind="book" />
            <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5 text-sm text-[#d8b48a] font-semibold">
                <FaAward aria-hidden="true" /> Peer-Reviewed Publication
              </span>
              <span>{research.paperId}</span>
              <span>E-ISSN {research.issn}</span>
            </p>
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white leading-tight text-balance">
              {research.title}
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              By {research.author}. Published {research.datePublished} in the{' '}
              <strong className="font-medium text-zinc-200">{research.journal}</strong>, Volume {research.volume},
              Issue {research.issue} ({research.period}).
            </p>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-5 py-2">
              {research.highlights.map((h) => (
                <div key={h.label} className="flex flex-col-reverse justify-end border-l border-[#d8b48a]/40 pl-4">
                  <dt className="text-xs text-zinc-400 mt-1">{h.label}</dt>
                  <dd className="text-2xl font-semibold text-white">{h.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-3">
              <a
                href={research.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-zinc-200 text-black text-xs font-semibold transition-colors"
              >
                <FaBookOpen aria-hidden="true" /> Read on IJSAT <FaExternalLinkAlt size={10} aria-hidden="true" />
              </a>
              <a href="#citation" className={ghost}>
                <FaQuoteRight size={10} aria-hidden="true" /> Cite this paper
              </a>
              <a href={research.doiUrl} target="_blank" rel="noopener noreferrer" className={ghost}>
                DOI: {research.doi}
              </a>
            </div>
          </div>
          <div className="lg:col-span-5 pr-5 w-full max-w-md mx-auto lg:max-w-none">
            <Certificate3D />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14">
          <Lane kind="book" />
          <div className="lg:col-span-8 min-w-0 space-y-12">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Abstract</h3>
            <p className="text-sm text-zinc-300 leading-relaxed">{research.abstract}</p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Key contributions</h3>
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {contributions.map((c, i) => (
                <motion.li
                  key={c.title}
                  initial={{ opacity: 0, x: 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] }}
                  className="py-5"
                >
                  <h4 className="text-base font-semibold text-[#d8b48a]">{c.title}</h4>
                  <p className="mt-1.5 text-sm text-zinc-300 leading-relaxed">{c.text}</p>
                </motion.li>
              ))}
            </ul>
          </div>
          <Citation />
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 lg:leading-[38px]">Keywords</h3>
            <ul className="flex flex-wrap gap-2">
              {research.keywords.map((kw) => (
                <li key={kw} className="px-3.5 py-1.5 rounded-full border border-white/12 bg-white/[0.04] text-sm text-zinc-200">
                  {kw}
                </li>
              ))}
            </ul>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
