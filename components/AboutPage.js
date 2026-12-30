'use client';
import React from 'react';
import Link from 'next/link';
import { MotionConfig } from 'framer-motion';
import Reveal from './Reveal';
import AboutStage from './about/AboutStage';
import { scriptFont, ticketFont } from './about/fonts';
import s from './about/about.module.css';

const cvFile = '/assets/Mohd-Noman-Qadri-Resume.pdf';

const facts = [
  { label: 'Location', value: 'New Delhi, Delhi NCR, India' },
  { label: 'Education', value: 'B.Sc. (Maths & Computer Science), MCA (Pursuing)' },
  { label: 'Email', value: 'nomanqadri@alqadridev.in', link: 'mailto:nomanqadri@alqadridev.in' },
  { label: 'Phone', value: '+91 6392525639', link: 'tel:+916392525639' },
];

const socials = [
  { name: 'GitHub', url: 'https://github.com/nomanqadri34' },
  { name: 'LinkedIn', url: 'https://linkedin.com/in/nomanqadri34' },
  { name: 'Twitter', url: 'https://twitter.com/nomanqadri34' },
];

const stats = [
  { value: '2+', label: 'Years Experience' },
  { value: 'MCA', label: 'Computer Application' },
  { value: 'MERN', label: 'Stack Expertise' },
  { value: '17+', label: 'Projects Completed' },
  { value: '7+', label: 'Happy Clients' },
  { value: '10', label: 'Certifications' },
];

const stack = ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript', 'TypeScript', 'Python', 'Tailwind CSS'];
const principles = ['Clean Code Principles', 'User-Centric Design', 'Agile Methodology', 'Continuous Learning'];

const values = [
  { title: 'Integrity', desc: "I believe in honesty, transparency, and strong moral principles in all my work. Building trust through ethical practices." },
  { title: 'Innovation', desc: "I strive to find creative solutions and embrace new technologies. Always pushing boundaries and thinking outside the box." },
  { title: 'Collaboration', desc: "I value teamwork and believe great things are built together. Open communication and mutual respect drive success." },
  { title: 'Growth', desc: "Continuous learning and self-improvement are at the core of my journey. Never stop evolving and adapting." },
  { title: 'Passion', desc: "Deeply passionate about creating meaningful digital experiences that make a real difference in people's lives." },
  { title: 'Excellence', desc: "Committed to delivering high-quality work that exceeds expectations. Attention to detail in every project." },
];

const achievements = [
  { title: 'Top Performer', desc: 'Recognized for exceptional performance and dedication at Gozler Ed Tech' },
  { title: 'Fast Learner', desc: 'Quickly mastered MERN stack and delivered production-ready applications' },
  { title: 'Client Satisfaction', desc: '100% client satisfaction rate across 7+ successful projects' },
  { title: 'Problem Solver', desc: 'Known for finding creative solutions to complex technical challenges' },
];

const interests = [
  { label: 'Coding', desc: 'Building innovative solutions' },
  { label: 'Reading', desc: 'Tech blogs & programming books' },
  { label: 'Traveling', desc: 'Exploring new cultures' },
  { label: 'Fitness', desc: 'Health through exercise' },
  { label: 'Music', desc: 'Inspiration & relaxation' },
  { label: 'Gaming', desc: 'Strategic problem-solving' },
  { label: 'Photography', desc: 'Capturing moments' },
  { label: 'Coffee', desc: 'Fueling creativity' },
];
const TILTS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'];

function Heading({ children }) {
  return (
    <h2 className="text-balance text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
      {children}
    </h2>
  );
}

export default function AboutMe() {
  return (
    <MotionConfig reducedMotion="user">
      <div className={`${ticketFont.variable} ${scriptFont.variable}`}>
        <AboutStage cvFile={cvFile} />

        <div className={s.body}>
          <div className="mx-auto max-w-7xl space-y-24 px-4 py-24 sm:px-6 sm:py-32 lg:space-y-32 lg:px-8">
            <section aria-label="My journey" className="grid gap-12 lg:grid-cols-12">
              <Reveal className="lg:col-span-7">
                <h2 className={`${s.handwritten} -rotate-3 text-6xl sm:text-7xl`}>my journey</h2>
                <p className="mt-8 text-pretty text-xl leading-relaxed text-zinc-100 sm:text-2xl sm:leading-relaxed">
                  From a curious computer science student to a dedicated full stack developer, my path
                  has been shaped by continuous learning, creative problem-solving, and a passion for
                  building applications that make a difference.
                </p>
                <p className="mt-6 max-w-2xl text-pretty leading-relaxed text-zinc-400">
                  I&apos;m a passionate Full Stack, AI/ML &amp; DevOps Developer based in New Delhi,
                  India, currently pursuing an MCA at Jamia Hamdard University. My journey is fueled
                  by an insatiable curiosity for technology and a commitment to crafting digital
                  solutions that create meaningful impact. I specialize in the MERN stack and thrive
                  on transforming complex problems into elegant, user-friendly applications.
                </p>
              </Reveal>
              <Reveal delay={120} className="lg:col-span-5 lg:pt-6">
                <dl className={s.facts}>
                  {facts.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>
                        {f.link ? (
                          <a href={f.link} className="underline-offset-4 hover:underline">
                            {f.value}
                          </a>
                        ) : (
                          f.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-8 flex flex-wrap gap-3">
                  {socials.map((x) => (
                    <a key={x.name} href={x.url} target="_blank" rel="noopener noreferrer" className={s.tag}>
                      {x.name}
                    </a>
                  ))}
                </div>
              </Reveal>
            </section>

            <Reveal>
              <dl className={s.stats}>
                {stats.map((x) => (
                  <div key={x.label} className="flex flex-col-reverse justify-end">
                    <dt>{x.label}</dt>
                    <dd>{x.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <section aria-label="How I work" className="grid gap-14 lg:grid-cols-2 lg:gap-20">
              <Reveal>
                <Heading>Technical Expertise</Heading>
                <p className="mt-5 max-w-xl leading-relaxed text-zinc-400">
                  Specializing in modern web technologies with a focus on creating scalable, efficient,
                  and user-centric applications that solve real-world problems.
                </p>
                <ul className="mt-7 flex flex-wrap gap-2">
                  {stack.map((t) => (
                    <li key={t} className="border border-white/15 bg-white/[0.05] px-3.5 py-2 text-sm font-medium text-zinc-100">
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={120}>
                <Heading>Development Philosophy</Heading>
                <p className="mt-5 max-w-xl leading-relaxed text-zinc-400">
                  I believe in writing clean, maintainable code and creating intuitive user
                  experiences. Every project is an opportunity to learn something new and push the
                  boundaries of what&apos;s possible.
                </p>
                <ul className="mt-7 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {principles.map((p) => (
                    <li key={p} className="border-l-2 border-[#d8b48a] pl-3 text-sm font-medium text-zinc-100">
                      {p}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>

            <section aria-label="Core values">
              <Reveal>
                <Heading>Core Values</Heading>
              </Reveal>
              <div className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {values.map((v, i) => (
                  <Reveal key={v.title} delay={(i % 3) * 70}>
                    <h3 className="border-b-[1.5px] border-dotted border-white/30 pb-3 text-xl font-semibold text-white">
                      {v.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-400">{v.desc}</p>
                  </Reveal>
                ))}
              </div>
            </section>

            <section aria-label="Achievements and interests" className="grid gap-16 lg:grid-cols-2 lg:gap-20">
              <Reveal>
                <Heading>Key Achievements</Heading>
                <dl className="mt-8">
                  {achievements.map((a) => (
                    <div key={a.title} className="border-b-[1.5px] border-dotted border-white/30 py-4">
                      <dt className="font-semibold text-[#e6c49c]">{a.title}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-zinc-400">{a.desc}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
              <Reveal delay={120}>
                <Heading>Personal Interests</Heading>
                <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-7">
                  {interests.map((x, i) => (
                    <li key={x.label}>
                      <span
                        className={`inline-block bg-[#f7f3ee] px-3.5 py-2 text-sm font-semibold text-[#0d0d0f] shadow-[0_3px_0_#a98455] ${TILTS[i % TILTS.length]}`}
                      >
                        {x.label}
                      </span>
                      <p className="mt-3 text-sm text-zinc-400">{x.desc}</p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>

            <Reveal className="text-center">
              <h2 className={`${s.poster} text-balance text-white`}>Let&apos;s Create Something Amazing!</h2>
              <p className="mx-auto mt-6 max-w-xl leading-relaxed text-zinc-400">
                I&apos;m always excited to collaborate on innovative projects and bring creative ideas
                to life.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link href="/contact" className={s.tag}>
                  Get In Touch
                </Link>
                <Link href="/" className={s.tag}>
                  View My Work
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
