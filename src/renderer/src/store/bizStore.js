import { create } from 'zustand'
import { MOCK_USERS } from '../mock/mockData'

export const useBizStore = create((set) => ({
  events: [],
  alerts: [],
  users: MOCK_USERS.map((u) => ({ ...u })),
  selectedEventId: null,

  addEvent: (event) =>
    set((state) => {
      const events = [event, ...state.events].slice(0, 100)
      const alerts =
        event.riskLevel === 'HIGH' || event.riskLevel === 'CRITICAL'
          ? [event, ...state.alerts].slice(0, 50)
          : state.alerts

      const users = event.userId
        ? state.users.map((u) => {
            if (u.id !== event.userId) return u
            const base = { ...u, requests: u.requests + 1, lastActive: event.timestamp }
            if (event.action === 'BLOCKED') {
              return { ...base, riskScore: Math.min(99, u.riskScore + 2), incidents: u.incidents + 1 }
            }
            return base
          })
        : state.users

      return { events, alerts, users }
    }),

  blockUser: (id) =>
    set((state) => ({
      users: state.users.map((u) => (u.id === id ? { ...u, isBlocked: true } : u))
    })),

  unblockUser: (id) =>
    set((state) => ({
      users: state.users.map((u) => (u.id === id ? { ...u, isBlocked: false } : u))
    })),

  selectEvent: (id) => set({ selectedEventId: id }),
  clearSelection: () => set({ selectedEventId: null }),
  clear: () => set({ events: [], alerts: [], selectedEventId: null })
}))
