import { create } from 'zustand'
import { COLORWAYS, SWITCHES } from './lib/config'
import { setMuted } from './lib/audio'

export const useStore = create((set, get) => ({
  colorwayIndex: 0,
  switchIndex: 0,
  legends: true,
  glow: true,
  muted: false,

  colorway: () => COLORWAYS[get().colorwayIndex],
  switchProfile: () => SWITCHES[get().switchIndex],

  setColorway: (i) => set({ colorwayIndex: i }),
  setSwitch: (i) => set({ switchIndex: i }),
  toggleLegends: () => set((s) => ({ legends: !s.legends })),
  toggleGlow: () => set((s) => ({ glow: !s.glow })),
  toggleMuted: () =>
    set((s) => {
      setMuted(!s.muted)
      return { muted: !s.muted }
    }),
}))
