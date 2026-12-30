'use client';
import React, { useState } from 'react';
import { FaPause, FaPlay } from 'react-icons/fa';
import { skillLevels } from '@/lib/data/skillLevels';
import { usePrefersReducedMotion } from '../services/usePrefersReducedMotion';
import SkillGlobe, { placeSkills } from './SkillGlobe';
import { Stage } from './journey/Stage';
import { skillIcons } from './skillIcons';

const categories = ['All', ...Object.keys(skillLevels)];
const placed = placeSkills(
  Object.entries(skillLevels).flatMap(([category, list]) => list.map(([name, level]) => ({ name, level, category }))),
);

export default function SkillLevels() {
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState('React.js');
  const [choice, setChoice] = useState(null); // null until the visitor presses play or pause
  const calm = usePrefersReducedMotion();
  const playing = choice ?? !calm;
  const skill = placed.find((s) => s.name === selected);
  const [Icon, color] = skillIcons[selected];
  const shown = placed.filter((s) => category === 'All' || s.category === category);

  const select = (name) => {
    setSelected(name);
    if (category !== 'All' && placed.find((s) => s.name === name).category !== category) setCategory('All');
  };

  const filter = (c) => {
    setCategory(c);
    if (c !== 'All' && skill.category !== c) setSelected(placed.find((s) => s.category === c).name);
  };

  return (
    <div id="proficiency" className="mt-14 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <h4 className="text-xl sm:text-2xl font-semibold text-white">My skill planet</h4>
        <div role="group" aria-label="Filter skills" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => filter(c)}
              className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
                category === c
                  ? 'bg-white text-black border-white'
                  : 'text-zinc-300 border-white/15 hover:border-white/40 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        <div className="lg:col-span-7 relative h-[390px] sm:h-[clamp(430px,calc(100vh-160px),640px)] -mx-4 sm:mx-0 overflow-hidden">
          <Stage kind="core" size={330} className="absolute inset-0" />
          <SkillGlobe placed={placed} category={category} selected={selected} playing={playing} onSelect={select} />
          <button
            type="button"
            onClick={() => setChoice(!playing)}
            aria-label={playing ? 'Pause globe rotation' : 'Play globe rotation'}
            className="absolute z-[300] right-4 bottom-3 w-11 h-11 grid place-items-center rounded-full border border-white/20 bg-[#111116] text-white hover:bg-white hover:text-black transition-colors"
          >
            {playing ? <FaPause size={12} /> : <FaPlay size={12} className="ml-0.5" />}
          </button>
        </div>

        <div className="lg:col-span-5">
          <div aria-live="polite" className="flex items-center gap-5">
            <Icon size={54} color={color} aria-hidden="true" className="shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-xl font-semibold text-white">{skill.name}</p>
                <p className="text-xl font-semibold text-white tabular-nums">{skill.level}%</p>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{ width: `${skill.level}%`, backgroundColor: color }}
                />
              </div>
              <p className="mt-2 text-xs text-zinc-400">{skill.category}</p>
            </div>
          </div>

          <ul aria-label="All skills" className="mt-6 pt-5 border-t border-white/10 flex flex-wrap gap-2">
            {shown.map((s) => {
              const [SkillIcon, tint] = skillIcons[s.name];
              const on = s.name === selected;
              return (
                <li key={s.name}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => select(s.name)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs transition-colors ${
                      on
                        ? 'border-[#e0b988] bg-[#e0b988]/10 text-white'
                        : 'border-white/10 text-zinc-300 hover:border-white/35 hover:text-white'
                    }`}
                  >
                    <SkillIcon size={14} color={tint} aria-hidden="true" />
                    {s.name}
                    <span className="text-zinc-400 tabular-nums">{s.level}%</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
