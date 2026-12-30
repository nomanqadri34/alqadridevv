import { create } from 'zustand';
import { ITEMS } from './items';

const clamp = (v) => Math.max(0, Math.min(ITEMS.length - 1, v));

/** Interaction state shared by the 3D scene and the HTML overlays. */
export const useUniverse = create((set, get) => ({
  /** 'intro' while the arc splash plays, 'world' afterwards. */
  phase: 'intro',
  /** 0..1 progress of the intro timeline (driven by GSAP). */
  intro: { t: 0 },
  /** Loading progress of essential media (0..1). */
  loaded: 0,
  /** Global index into ITEMS of the focused panel. */
  index: 0,
  /** Live drag offset of the active ring, in radians. */
  drag: 0,
  /** Item opened in the detail dialog (or null). */
  open: null,
  /** Orbit-around-me mode. */
  inspect: false,
  contactOpen: false,
  /** True while a drag moved far enough that the pointer-up must not count as a click. */
  dragMoved: false,
  quickOpen: false,
  reducedMotion: false,
  mobile: false,

  setPhase: (phase) => set({ phase }),
  setLoaded: (loaded) => set({ loaded }),
  go: (i) => set({ index: clamp(i), drag: 0 }),
  step: (d) => set({ index: clamp(get().index + d), drag: 0 }),
  setDrag: (drag) => set({ drag }),
  openItem: (item) => set({ open: item, inspect: false }),
  close: () => set({ open: null }),
  setInspect: (inspect) => set({ inspect, open: null }),
  setContact: (contactOpen) => set({ contactOpen, open: null }),
  setQuick: (quickOpen) => set({ quickOpen }),
  setEnv: (env) => set(env),
  /** Primary action of a panel: open details, open the form, or follow its link. */
  activate: (item) => {
    const a = item.action;
    if (a?.type === 'form') return set({ contactOpen: true, open: null });
    if (a?.type === 'quick') return set({ quickOpen: true, open: null });
    if (a?.type === 'href') {
      if (a.external) window.open(a.href, '_blank', 'noopener,noreferrer');
      else window.location.href = a.href;
      return;
    }
    set({ open: item, inspect: false });
  },
}));
