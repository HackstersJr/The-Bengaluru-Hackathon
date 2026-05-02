import { create } from 'zustand'

export const useAppStore = create((set) => ({
  mode: 'landing',
  setMode: (mode) => set({ mode })
}))
