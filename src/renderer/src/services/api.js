/**
 * Sentinel API service layer.
 * Wraps WebSocket event streaming + REST calls to the backend.
 * When the backend is unavailable, callers fall back to the mock emitter.
 */

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:7331'
const WS_URL = BACKEND_URL.replace(/^http/, 'ws') + '/events'

class SentinelAPI {
  constructor() {
    this._ws = null
    this._onEvent = null
    this._onConnect = null
    this._onDisconnect = null
    this.connected = false
  }

  /**
   * Try to open a WebSocket connection to the backend.
   * @param {(event: object) => void} onEvent   - called for each incoming event
   * @param {() => void}              onConnect  - called when connection is established
   * @param {() => void}              onDisconnect - called when connection is lost
   */
  connect(onEvent, onConnect, onDisconnect) {
    this._onEvent = onEvent
    this._onConnect = onConnect
    this._onDisconnect = onDisconnect
    this._open()
  }

  disconnect() {
    if (this._ws) {
      this._ws.onclose = null // prevent reconnect loop
      this._ws.close()
      this._ws = null
    }
    this.connected = false
  }

  _open() {
    try {
      const ws = new WebSocket(WS_URL)
      this._ws = ws

      ws.onopen = () => {
        this.connected = true
        this._onConnect?.()
      }

      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data)
          // USER_UPDATE messages are handled separately — only forward events
          if (data.type !== 'USER_UPDATE') {
            this._onEvent?.(data)
          }
        } catch {
          // ignore malformed messages
        }
      }

      ws.onclose = () => {
        this.connected = false
        this._ws = null
        this._onDisconnect?.()
      }

      ws.onerror = () => {
        // onerror is always followed by onclose, so let onclose handle it
        this.connected = false
      }
    } catch {
      this.connected = false
      this._onDisconnect?.()
    }
  }

  // ---- REST ----

  async getStatus() {
    const res = await fetch(`${BACKEND_URL}/api/status`)
    return res.json()
  }

  async getUsers() {
    const res = await fetch(`${BACKEND_URL}/api/users`)
    return res.json()
  }

  async blockUser(userId) {
    const res = await fetch(`${BACKEND_URL}/api/users/${userId}/block`, { method: 'POST' })
    return res.json()
  }

  async unblockUser(userId) {
    const res = await fetch(`${BACKEND_URL}/api/users/${userId}/unblock`, { method: 'POST' })
    return res.json()
  }

  async getEvents({ mode, limit = 50, offset = 0, minRisk } = {}) {
    const params = new URLSearchParams()
    if (mode) params.set('mode', mode)
    if (minRisk) params.set('minRisk', minRisk)
    params.set('limit', String(limit))
    params.set('offset', String(offset))
    const res = await fetch(`${BACKEND_URL}/api/events?${params}`)
    return res.json()
  }

  /**
   * Send content through the real Claude guardrail.
   * Returns the classified event object.
   */
  async analyze({ content, type = 'PROMPT', source = 'unknown', mode = 'business', userId = null }) {
    const res = await fetch(`${BACKEND_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, type, source, mode, userId }),
    })
    return res.json()
  }
}

export const sentinelAPI = new SentinelAPI()

/**
 * useBackendConnection — helper for dashboards.
 *
 * Tries to connect to the backend. If no connection within `timeoutMs`,
 * calls `onFallback` so the dashboard can start the mock emitter instead.
 *
 * Returns a cleanup function.
 */
export function connectWithFallback({ onEvent, onFallback, timeoutMs = 2000 }) {
  let fell = false

  const fallback = () => {
    if (!fell) {
      fell = true
      onFallback()
    }
  }

  sentinelAPI.connect(
    onEvent,
    () => {
      // Connected — clear fallback timer
      clearTimeout(timer)
    },
    () => {
      // Disconnected (either never connected or dropped mid-session)
      fallback()
    }
  )

  // If backend doesn't respond quickly, fall back to mock
  const timer = setTimeout(() => {
    if (!sentinelAPI.connected) fallback()
  }, timeoutMs)

  return () => {
    clearTimeout(timer)
    sentinelAPI.disconnect()
  }
}
