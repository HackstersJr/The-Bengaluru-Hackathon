import { X } from 'lucide-react'
import { RiskBadge } from '../../components/ui/RiskBadge'
import { ActionBadge } from '../../components/ui/ActionBadge'
import { format } from 'date-fns'

const TYPE_ICONS = {
  SHELL: '⌨',
  FILE_ACCESS: '📄',
  SYSCALL: '⚙',
  TOOL_CALL: '🔧',
  PORT: '🔌'
}

export function DevDetailPanel({ event, onClose }) {
  if (!event) return null

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: 360,
        height: '100%',
        background: 'var(--bg-surface)',
        borderLeft: '1px solid var(--border)',
        boxShadow: '-4px 0 16px rgba(90, 90, 180, 0.1)',
        animation: 'slideInRight 250ms ease-out',
        overflowY: 'auto',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 14px',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 18 }}>{TYPE_ICONS[event.type] || '•'}</span>
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--accent-violet)',
              background: 'var(--accent-violet-light)',
              padding: '2px 7px',
              borderRadius: 4
            }}
          >
            {event.type}
          </span>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            padding: 4,
            borderRadius: 4
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-base)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
        >
          <X size={15} />
        </button>
      </div>

      <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <RiskBadge level={event.riskLevel} size="lg" />
          <ActionBadge action={event.action} />
        </div>

        <div>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', marginBottom: 6 }}>
            SOURCE
          </div>
          <div
            style={{
              fontFamily: 'JetBrains Mono, Menlo, monospace',
              fontSize: 12,
              color: 'var(--text-primary)',
              background: 'var(--bg-base)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              padding: '7px 10px'
            }}
          >
            {event.source}
          </div>
        </div>

        <div>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', marginBottom: 6 }}>
            CONTENT
          </div>
          <div
            style={{
              fontFamily: 'JetBrains Mono, Menlo, monospace',
              fontSize: 11,
              color: 'var(--text-primary)',
              background: 'var(--bg-base)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              padding: '8px 10px',
              wordBreak: 'break-all',
              lineHeight: 1.6
            }}
          >
            {event.content}
          </div>
        </div>

        {event.guardrailReason && (
          <div>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.06em', marginBottom: 6 }}>
              GUARDRAIL REASONING
            </div>
            <div
              style={{
                fontSize: 12,
                color: 'var(--accent-violet)',
                background: 'var(--accent-violet-light)',
                border: '1px solid rgba(90, 90, 180, 0.2)',
                borderRadius: 6,
                padding: '8px 10px',
                lineHeight: 1.6
              }}
            >
              {event.guardrailReason}
            </div>
          </div>
        )}

        <div style={{ marginTop: 'auto', paddingTop: 8, borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
            {format(new Date(event.timestamp), 'MMM d, yyyy HH:mm:ss')}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, fontFamily: 'monospace' }}>
            ID: {event.id}
          </div>
        </div>
      </div>
    </div>
  )
}
