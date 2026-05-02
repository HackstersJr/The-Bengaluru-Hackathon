import { create } from 'zustand'

export const useDevStore = create((set) => ({
  events: [],
  alerts: [],
  selectedEventId: null,

  addEvent: (event) =>
    set((state) => {
      const events = [event, ...state.events].slice(0, 100)
      const alerts =
        event.riskLevel === 'HIGH' || event.riskLevel === 'CRITICAL'
          ? [event, ...state.alerts].slice(0, 50)
          : state.alerts
      return { events, alerts }
    }),

  selectEvent: (id) => set({ selectedEventId: id }),
  clearSelection: () => set({ selectedEventId: null }),
  clear: () => set({ events: [], alerts: [], selectedEventId: null })
}))
