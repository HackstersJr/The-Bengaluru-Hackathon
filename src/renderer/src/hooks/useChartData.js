import { useMemo } from 'react'

export function useChartData(events) {
  return useMemo(() => {
    const now = Date.now()
    const bucketMs = 10_000
    const buckets = Array.from({ length: 30 }, (_, i) => ({
      t: now - (29 - i) * bucketMs,
      label: i,
      ALLOWED: 0,
      WARNED: 0,
      BLOCKED: 0
    }))

    events.forEach((e) => {
      const age = now - new Date(e.timestamp).getTime()
      const idx = 29 - Math.floor(age / bucketMs)
      if (idx >= 0 && idx < 30) {
        buckets[idx][e.action] = (buckets[idx][e.action] || 0) + 1
      }
    })

    return buckets
  }, [events])
}
