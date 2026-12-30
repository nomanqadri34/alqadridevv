'use client';
import { create } from 'zustand';

export type Tier = 'high' | 'medium' | 'simple';
export type ViewPref = 'auto' | 'simple';

type ExperienceState = {
  tier: Tier | null;
  viewPref: ViewPref;
  /** True while the separate full-screen Welcome Splash is active (hides Navbar). */
  splashOpen: boolean;
  sceneReady: boolean;
  sound: boolean;
  formFocused: boolean;
  formSent: number;
  setTier: (t: Tier) => void;
  setViewPref: (v: ViewPref) => void;
  setSplashOpen: (v: boolean) => void;
  setSceneReady: (v: boolean) => void;
  toggleSound: () => void;
  setFormFocused: (v: boolean) => void;
  markFormSent: () => void;
};

export const useExperience = create<ExperienceState>((set) => ({
  tier: null,
  viewPref: 'auto',
  splashOpen: true,
  sceneReady: false,
  sound: false,
  formFocused: false,
  formSent: 0,
  setTier: (tier) => set({ tier }),
  setViewPref: (viewPref) => {
    try {
      localStorage.setItem('aqd:view', viewPref);
    } catch {}
    set({ viewPref });
  },
  setSplashOpen: (splashOpen) => set({ splashOpen }),
  setSceneReady: (sceneReady) => set({ sceneReady }),
  toggleSound: () => set((s) => ({ sound: !s.sound })),
  setFormFocused: (formFocused) => set({ formFocused }),
  markFormSent: () => set((s) => ({ formSent: s.formSent + 1 })),
}));

export const journey = {
  t: 0,
  pointer: { x: 0, y: 0 },
  active: true,
};
