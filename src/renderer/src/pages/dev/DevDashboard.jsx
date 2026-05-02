import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDevStore } from '../../store/devStore'
import { startEmitter, stopEmitter } from '../../mock/eventEmitter'
import { connectWithFallback } from '../../services/api'
import { Titlebar } from '../../components/layout/Titlebar'
import { MetricsRow } from '../../components/layout/MetricsRow'
import { TimelineChart } from '../../components/layout/TimelineChart'
import { SearchBar } from '../../components/layout/SearchBar'
import { BottomNav } from '../../components/layout/BottomNav'
import { DevFeed } from './DevFeed'
import { DevDetailPanel } from './DevDetailPanel'
import { EventRow } from '../../components/ui/EventRow'
import { ActionBadge } from '../../components/ui/ActionBadge'
import { RiskBadge } from '../../components/ui/RiskBadge'
import { isToday } from 'date-fns'
import { format } from 'date-fns'

export function DevDashboard() {
  const navigate = useNavigate()
  const { events, alerts, selectedEventId, addEvent, selectEvent, clearSelection, clear } =
    useDevStore()
  const [activeTab, setActiveTab] = useState('activity')
  const [search, setSearch] = useState('')
  const [liveSource, setLiveSource] = useState('connecting') // 'connecting' | 'backend' | 'mock'

  useEffect(() => {
    const cleanup = connectWithFallback({
      onEvent: (e) => addEvent(e),
      onFallback: () => {
        setLiveSource('mock')
        startEmitter((e) => addEvent(e), 'developer')
      },
      timeoutMs: 2000,
    })
    // If backend connected successfully, mark it
    const checkTimer = setTimeout(() => {
      import('../../services/api').then(({ sentinelAPI }) => {
        if (sentinelAPI.connected) setLiveSource('backend')
      })
    }, 2500)

    return () => {
      cleanup()
      stopEmitter()
      clearTimeout(checkTimer)
      clear()
    }
  }, [])

  const filteredEvents = events.filter(
    (e) =>
      search === '' ||
      e.type.toLowerCase().includes(search.toLowerCase()) ||
      e.source.toLowerCase().includes(search.toLowerCase()) ||
      e.content.toLowerCase().includes(search.toLowerCase())
  )

  const selectedEvent = events.find((e) => e.id === selectedEventId) || null

  const chips = [
    { label: 'Total', value: events.length, variant: 'default' },
    {
      label: 'Blocked',
      value: events.filter((e) => e.action === 'BLOCKED').length,
      variant: 'red'
    },
    {
      label: 'Warned',
      value: events.filter((e) => e.action === 'WARNED').length,
      variant: 'amber'
    },
    {
      label: 'Allowed',
      value: events.filter((e) => e.action === 'ALLOWED').length,
      variant: 'green'
    },
    {
      label: 'Critical',
      value: events.filter((e) => e.riskLevel === 'CRITICAL').length,
      variant: 'red'
    },
    { label: 'Alerts', value: alerts.length, variant: 'violet' },
    {
      label: 'Source',
      value: liveSource === 'backend' ? '● Backend' : liveSource === 'mock' ? '◌ Mock' : '… Connecting',
      variant: liveSource === 'backend' ? 'green' : 'default'
    }
  ]

  const alertEvents = events.filter(
    (e) => e.riskLevel === 'HIGH' || e.riskLevel === 'CRITICAL'
  )
  const todayAlerts = alertEvents.filter((e) => isToday(new Date(e.timestamp)))
  const earlierAlerts = alertEvents.filter((e) => !isToday(new Date(e.timestamp)))

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
        background: 'var(--bg-base)'
      }}
    >
      <Titlebar title="Sentinel · Developer" onBack={() => navigate('/')} />
      <MetricsRow chips={chips} />
      <TimelineChart events={events} />
      <SearchBar value={search} onChange={setSearch} placeholder="Search events..." />

      <div style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
        {activeTab === 'activity' && (
          <DevFeed
            events={filteredEvents}
            selectedEventId={selectedEventId}
            onSelect={selectEvent}
          />
        )}

        {activeTab === 'apps' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: 120,
              color: 'var(--text-muted)',
              fontSize: 13
            }}
          >
            Agent process map coming soon
          </div>
        )}

        {activeTab === 'alerts' && (
          <div>
            {todayAlerts.length > 0 && (
              <div>
                <div
                  style={{
                    padding: '8px 14px 4px',
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    color: 'var(--text-muted)',
                    background: 'var(--bg-elevated)',
                    borderBottom: '1px solid var(--border)'
                  }}
                >
                  TODAY
                </div>
                {todayAlerts.map((e) => (
                  <EventRow
                    key={e.id}
                    event={e}
                    selected={selectedEventId === e.id}
                    onSelect={selectEvent}
                  />
                ))}
              </div>
            )}
            {earlierAlerts.length > 0 && (
              <div>
                <div
                  style={{
                    padding: '8px 14px 4px',
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    color: 'var(--text-muted)',
                    background: 'var(--bg-elevated)',
                    borderBottom: '1px solid var(--border)'
                  }}
                >
                  EARLIER
                </div>
                {earlierAlerts.map((e) => (
                  <EventRow
                    key={e.id}
                    event={e}
                    selected={selectedEventId === e.id}
                    onSelect={selectEvent}
                  />
                ))}
              </div>
            )}
            {alertEvents.length === 0 && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 120,
                  color: 'var(--text-muted)',
                  fontSize: 13
                }}
              >
                No alerts yet
              </div>
            )}
          </div>
        )}

        {activeTab === 'events' && (
          <div>
            {filteredEvents.length === 0 ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 120,
                  color: 'var(--text-muted)',
                  fontSize: 13
                }}
              >
                No events
              </div>
            ) : (
              filteredEvents.map((e) => (
                <div
                  key={e.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '6px 14px',
                    borderBottom: '1px solid var(--border)',
                    cursor: 'pointer'
                  }}
                  onClick={() => selectEvent(e.id)}
                >
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: 10,
                      color: 'var(--text-muted)',
                      flexShrink: 0,
                      width: 68
                    }}
                  >
                    {format(new Date(e.timestamp), 'HH:mm:ss')}
                  </span>
                  <ActionBadge action={e.action} />
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: 'var(--accent-violet)',
                      background: 'var(--accent-violet-light)',
                      padding: '1px 5px',
                      borderRadius: 3,
                      flexShrink: 0
                    }}
                  >
                    {e.type}
                  </span>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: 10,
                      color: 'var(--text-muted)',
                      flexShrink: 0,
                      width: 80,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {e.source}
                  </span>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: 10,
                      color: 'var(--text-primary)',
                      flex: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {e.content}
                  </span>
                  <RiskBadge level={e.riskLevel} />
                </div>
              ))
            )}
          </div>
        )}

        {selectedEvent && (
          <DevDetailPanel event={selectedEvent} onClose={clearSelection} />
        )}
      </div>

      <BottomNav mode="developer" activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}
