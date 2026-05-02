import { DEV_EVENTS, BIZ_EVENTS } from './mockData'

let timeoutId = null
let devIndex = 0
let bizIndex = 0

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function startEmitter(addEvent, mode) {
  const pool = mode === 'developer' ? DEV_EVENTS : BIZ_EVENTS

  function emit() {
    const idx = mode === 'developer' ? devIndex : bizIndex
    const base = pool[idx % pool.length]

    addEvent({ ...base, id: generateId(), timestamp: new Date() })

    if (mode === 'developer') devIndex++
    else bizIndex++

    timeoutId = setTimeout(emit, 800 + Math.random() * 1700)
  }

  timeoutId = setTimeout(emit, 400 + Math.random() * 600)
}

export function stopEmitter() {
  if (timeoutId) {
    clearTimeout(timeoutId)
    timeoutId = null
  }
}
