'use client';
import type { Tier } from '@/lib/store/experience';

/**
 * Pragmatic WebGL tier detection:
 * - Only disables WebGL ('simple') if WebGL itself is unavailable or Save-Data 2G is active.
 * - Does NOT disable 3D on Windows `prefers-reduced-motion` (scenes instead respect
 *   reduced motion by slowing/pausing auto-rotation while staying fully interactive!).
 */
export function detectTier(): Tier {
  if (typeof window === 'undefined') return 'medium';
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  const saveData =
    !!nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? '');
  if (saveData) return 'simple';

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return 'simple';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    if (/intel|mali|adreno|powervr|apple gpu|swiftshader/i.test(renderer)) return 'medium';
    return 'high';
  } catch {
    return 'simple';
  }
}
