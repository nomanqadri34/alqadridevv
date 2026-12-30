import React from 'react';
import s from './services.module.css';

/* Three flat drawings per service. CSS floats them apart in isometric space,
   so each one reads as an exploded 3D model. Order: bottom, middle, top. */
const grid = (
  <path
    className={s.line}
    d="M10 10H190V190H10ZM10 55H190M10 100H190M10 145H190M55 10V190M100 10V190M145 10V190"
  />
);

const ART = {
  web: [
    <g key="0"><rect className={s.plate} x="10" y="25" width="180" height="150" rx="12" /><path className={s.line} d="M10 52H190" /><circle className={s.dot} cx="25" cy="39" r="4" /><circle className={s.dot} cx="39" cy="39" r="4" /></g>,
    <g key="1"><rect className={s.glass} x="24" y="66" width="86" height="94" rx="6" /><rect className={s.glass} x="122" y="66" width="54" height="40" rx="6" /><rect className={s.glass} x="122" y="118" width="54" height="42" rx="6" /></g>,
    <g key="2"><rect className={s.gold} x="36" y="128" width="50" height="18" rx="9" /><path className={s.goldLine} d="M36 86H96M36 102H78" /><rect className={s.gold} x="134" y="78" width="30" height="16" rx="3" /></g>,
  ],
  app: [
    <rect key="0" className={s.plate} x="50" y="5" width="100" height="190" rx="18" />,
    <g key="1"><rect className={s.glass} x="58" y="18" width="84" height="164" rx="10" /><path className={s.line} d="M58 70L142 48M84 18V182M58 118L142 134" /></g>,
    <g key="2"><path className={s.goldLine} d="M74 150V112L118 100V52" /><circle className={s.gold} cx="74" cy="152" r="8" /><circle className={s.gold} cx="118" cy="48" r="11" /></g>,
  ],
  '3d': [
    <g key="0">{grid}</g>,
    <g key="1"><rect className={s.glass} x="45" y="45" width="110" height="110" rx="4" /><path className={s.line} d="M45 45L155 155M155 45L45 155" /></g>,
    <g key="2"><rect className={s.gold} x="66" y="66" width="68" height="68" rx="4" /><path className={s.ink} d="M66 66L134 134M134 66L66 134" /></g>,
  ],
  seo: [
    <g key="0">{grid}</g>,
    <g key="1"><rect className={s.glass} x="24" y="118" width="26" height="60" /><rect className={s.glass} x="62" y="94" width="26" height="84" /><rect className={s.glass} x="100" y="66" width="26" height="112" /><rect className={s.glass} x="138" y="36" width="26" height="142" /></g>,
    <g key="2"><path className={s.goldLine} d="M24 126L74 96L112 74L172 26" /><circle className={s.gold} cx="172" cy="26" r="10" /><circle className={s.gold} cx="74" cy="96" r="5" /><circle className={s.gold} cx="112" cy="74" r="5" /></g>,
  ],
  ai: [
    <g key="0"><circle className={s.plate} cx="100" cy="100" r="90" /><circle className={s.line} cx="100" cy="100" r="60" /></g>,
    <g key="1"><path className={s.line} d="M100 100L40 50M100 100L160 46M100 100L172 122M100 100L118 176M100 100L34 138M40 50L160 46M34 138L118 176" /><circle className={s.glass} cx="100" cy="100" r="30" /></g>,
    <g key="2"><circle className={s.gold} cx="100" cy="100" r="16" /><circle className={s.gold} cx="40" cy="50" r="8" /><circle className={s.gold} cx="160" cy="46" r="8" /><circle className={s.gold} cx="172" cy="122" r="8" /><circle className={s.gold} cx="118" cy="176" r="8" /><circle className={s.gold} cx="34" cy="138" r="8" /></g>,
  ],
  devops: [
    <g key="0"><rect className={s.plate} x="10" y="10" width="180" height="180" rx="8" /></g>,
    <g key="1"><rect className={s.glass} x="24" y="24" width="70" height="152" rx="3" /><rect className={s.glass} x="106" y="24" width="70" height="152" rx="3" /><path className={s.line} d="M24 50H94M24 76H94M24 102H94M24 128H94M24 154H94M106 50H176M106 76H176M106 102H176M106 128H176M106 154H176" /></g>,
    <g key="2"><rect className={s.gold} x="106" y="24" width="70" height="152" rx="3" /><path className={s.ink} d="M106 50H176M106 76H176M106 102H176M106 128H176M106 154H176" /></g>,
  ],
};

export default function ServiceArt({ id }) {
  return (
    <div className={s.art} aria-hidden="true">
      <div className={s.iso}>
        {ART[id].map((layer, i) => (
          <svg key={i} viewBox="0 0 200 200" className={s.layer} style={{ '--i': i }}>
            {layer}
          </svg>
        ))}
      </div>
    </div>
  );
}
