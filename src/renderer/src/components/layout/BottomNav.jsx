const DEV_TABS = [
  { id: 'activity', label: 'Activity' },
  { id: 'apps', label: 'Apps' },
  { id: 'alerts', label: 'Alerts' },
  { id: 'events', label: 'Events' }
]

const BIZ_TABS = [
  { id: 'activity', label: 'Activity' },
  { id: 'users', label: 'Users' },
  { id: 'alerts', label: 'Alerts' },
  { id: 'events', label: 'Events' }
]

export function BottomNav({ mode, activeTab, onTabChange }) {
  const tabs = mode === 'developer' ? DEV_TABS : BIZ_TABS

  return (
    <div
      style={{
        height: 60,
        display: 'flex',
        alignItems: 'center',
        background: 'var(--bg-surface)',
        borderTop: '1px solid var(--border)',
        boxShadow: '0 -2px 8px rgba(90, 90, 180, 0.06)',
        flexShrink: 0
      }}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            style={{
              flex: 1,
              height: '100%',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--accent-violet)' : 'var(--text-muted)',
              borderTop: isActive ? '2px solid var(--accent-violet)' : '2px solid transparent',
              transition: 'color 150ms, border-color 150ms'
            }}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
