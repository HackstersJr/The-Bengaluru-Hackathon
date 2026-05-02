import { useMemo, useState, useEffect } from 'react'

export function useChartData(events) {
  // Tick every second so the time window shifts smoothly regardless of event rate
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [])

  return useMemo(() => {
    const now = Date.now()
    const bucketMs = 3_000  // 3-second buckets → 90-second window, events spread quickly
    const buckets = Array.from({ length: 30 }, (_, i) => ({
      label: `${-(29 - i) * 3}s`,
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, tick])
}
