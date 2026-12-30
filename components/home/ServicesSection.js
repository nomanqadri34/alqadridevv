import React from 'react';
import Reveal from '../Reveal';
import ServiceDeck from '../services/ServiceDeck';
import DealtCards from '../services/DealtCards';
import TestimonialDrum from './TestimonialDrum';
import { Corner, Lane, Stage } from './journey/Stage';
import s from '../services/services.module.css';

const reasons = [
  {
    stat: '100%',
    statLabel: 'On-time Delivery',
    title: 'Quality & Reliability',
    desc: 'Delivering robust, scalable solutions with guaranteed timelines.',
  },
  {
    stat: '7+',
    statLabel: 'Happy Clients',
    title: 'Client-Centric Approach',
    desc: 'Prioritizing your satisfaction through active listening and adaptation.',
  },
  {
    stat: '24/7',
    statLabel: 'Support Available',
    title: 'Continuous Support',
    desc: 'Providing ongoing maintenance and support for long-term success.',
  },
];

export default function ServicesSection() {
  return (
    <section id="services" aria-label="Services" className="relative scroll-mt-[76px] border-b border-white/[0.06]">
      {/* The dust sinks into the card deck here and rises out of it again below. */}
      <Stage kind="core" size={260} className="absolute right-0 w-3/5 top-0 h-screen" />
      <ServiceDeck />
      <div className={s.rest}>
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <div data-unfold className="mb-12 flow-root">
                <Corner kind="cube" />
                <h3 className="text-2xl font-semibold tracking-tight text-white sm:text-4xl">More ways I can help</h3>
              </div>
              <DealtCards />
            </div>
            <Lane kind="cube" />
          </div>

          <div className="mt-32 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <Lane kind="trophy" />
            <div className="min-w-0 lg:col-span-8">
            <Reveal className="flow-root">
              <Corner kind="trophy" />
              <h3 className="text-2xl font-semibold tracking-tight text-white sm:text-4xl">Why Choose Me?</h3>
              <p className="mt-5 max-w-xl leading-relaxed text-zinc-400">
                I combine technical expertise with creative problem-solving to deliver exceptional results.
              </p>
            </Reveal>
            <div className="mt-14 grid gap-12 md:grid-cols-3">
              {reasons.map((r, i) => (
                <Reveal key={r.title} delay={i * 90}>
                  <p className="text-5xl font-semibold tracking-tight text-[#e0b988]">{r.stat}</p>
                  <p className="mt-2 text-sm font-medium text-zinc-300">{r.statLabel}</p>
                  <h4 className="mt-6 border-t border-white/15 pt-5 text-lg font-semibold text-white">{r.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{r.desc}</p>
                </Reveal>
              ))}
            </div>
            </div>
          </div>

          <TestimonialDrum />
        </div>
      </div>
    </section>
  );
}
