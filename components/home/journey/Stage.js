import React from 'react';

/** An empty spot on the page where the travelling 3D object comes to rest. Purely decorative. */
export function Stage({ kind, size = 200, className = '' }) {
  return <div aria-hidden="true" data-stage={kind} data-size={size} className={`pointer-events-none ${className}`} />;
}

/** Desktop: a full-height column beside a section's content, where the object rides along. */
export function Lane({ kind, size = 330, className = '' }) {
  return <Stage kind={kind} size={size} className={`hidden lg:block lg:col-span-4 min-h-[300px] ${className}`} />;
}

/** Phones have no spare column, so the object sits to the right of the heading and the text wraps around it. */
export function Corner({ kind }) {
  return <Stage kind={kind} size={120} className="lg:hidden float-right ml-3 w-28 h-32 sm:w-40 sm:h-32" />;
}
