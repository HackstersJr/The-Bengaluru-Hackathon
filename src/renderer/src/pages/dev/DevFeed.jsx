import { EventRow } from '../../components/ui/EventRow'

const DEV_GROUP_MAP = {
  SHELL: 'Agent Processes',
  SYSCALL: 'Agent Processes',
  TOOL_CALL: 'Agent Processes',
  PORT: 'Agent Processes',
  FILE_ACCESS: 'Background Activity'
}

export function DevFeed({ events, selectedEventId, onSelect }) {
  if (events.length === 0) {
    return (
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
        Waiting for events...
      </div>
    )
  }

  const grouped = {}
  events.forEach((event) => {
    const group = DEV_GROUP_MAP[event.type] || 'Other'
    if (!grouped[group]) grouped[group] = []
    grouped[group].push(event)
  })

  return (
    <div>
      {Object.entries(grouped).map(([groupName, groupEvents]) => (
        <div key={groupName}>
          <div
            style={{
              padding: '8px 14px 4px',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              background: 'var(--bg-elevated)',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <span>{groupName.toUpperCase()}</span>
            <span
              style={{
                background: 'var(--accent-violet-light)',
                color: 'var(--accent-violet)',
                fontSize: 10,
                fontWeight: 600,
                padding: '1px 6px',
                borderRadius: 10
              }}
            >
              {groupEvents.length}
            </span>
          </div>
          {groupEvents.map((event) => (
            <EventRow
              key={event.id}
              event={event}
              selected={selectedEventId === event.id}
              onSelect={onSelect}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
