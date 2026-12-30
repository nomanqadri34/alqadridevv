'use client';
import React from 'react';
import s from './depth.module.css';

const lean = (e) => {
  if (e.pointerType === 'touch') return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 18}deg`);
  e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 18}deg`);
};
const settle = (e) => {
  e.currentTarget.style.setProperty('--ry', '0deg');
  e.currentTarget.style.setProperty('--rx', '0deg');
};

/** A thick 3D block that comes forward and leans toward the mouse. The still outer cell keeps hover steady. */
export default function Slab({ as: Tag = 'div', className = '', style, children }) {
  return (
    <Tag className={s.cell} style={style} onPointerMove={lean} onPointerLeave={settle}>
      <div className={`${s.slab} ${className}`}>{children}</div>
    </Tag>
  );
}
