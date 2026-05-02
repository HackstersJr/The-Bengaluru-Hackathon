import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { RiskBadge } from './RiskBadge'
import { ActionBadge } from './ActionBadge'
import { format } from 'date-fns'

const TYPE_ICONS = {
  SHELL: '⌨',
  FILE_ACCESS: '📄',
  SYSCALL: '⚙',
  TOOL_CALL: '🔧',
  PORT: '🔌',
  PROMPT: '💬',
  DB_QUERY: '🗄',
  API_CALL: '🌐'
}

function getRowBg(event, selected) {
  if (selected) return 'var(--accent-violet-light)'
  if (event.action === 'BLOCKED') return 'rgba(229, 64, 74, 0.04)'
  if (event.action === 'WARNED') return 'rgba(224, 148, 23, 0.04)'
  return 'transparent'
}

function getLeftBorder(event, selected) {
  if (selected) return '3px solid var(--accent-violet)'
  if (event.action === 'BLOCKED') return '3px solid #e5404a'
  if (event.action === 'WARNED') return '3px solid #e09417'
  return '3px solid transparent'
}

export function EventRow({ event, selected, onSelect }) {
  const [expanded, setExpanded] = useState(false)

  const handleRowClick = () => {
    onSelect(event.id)
  }

  const handleChevronClick = (e) => {
    e.stopPropagation()
    setExpanded((v) => !v)
  }

  return (
    <div
      key={event.id}
      className="animate-fade-slide-in"
      style={{
        borderLeft: getLeftBorder(event, selected),
        background: getRowBg(event, selected),
        borderBottom: '1px solid var(--border)',
        cursor: 'pointer',
        transition: 'background 150ms'
      }}
      onClick={handleRowClick}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '9px 14px 9px 12px'
        }}
      >
        <span style={{ fontSize: 15, flexShrink: 0 }}>{TYPE_ICONS[event.type] || '•'}</span>

        <span
          style={{
            fontFamily: 'JetBrains Mono, Menlo, monospace',
            fontSize: 11,
            color: 'var(--text-muted)',
            flexShrink: 0,
            width: 72
          }}
        >
          {format(new Date(event.timestamp), 'HH:mm:ss')}
        </span>

        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--accent-violet)',
            background: 'var(--accent-violet-light)',
            padding: '1px 6px',
            borderRadius: 3,
            flexShrink: 0
          }}
        >
          {event.type}
        </span>

        <span
          style={{
            fontFamily: 'JetBrains Mono, Menlo, monospace',
            fontSize: 11,
            color: 'var(--text-muted)',
            flexShrink: 0,
            width: 90,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
        >
          {event.source}
        </span>

        <span
          style={{
            fontFamily: 'JetBrains Mono, Menlo, monospace',
            fontSize: 11,
            color: 'var(--text-primary)',
            flex: 1,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
        >
          {event.content}
        </span>

        {event.userId && (
          <span
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              flexShrink: 0,
              marginRight: 4
            }}
          >
            {event.userId}
          </span>
        )}

        <RiskBadge level={event.riskLevel} />

        <ActionBadge action={event.action} />

        <button
          onClick={handleChevronClick}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '2px',
            color: 'var(--text-muted)',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            transition: 'transform 150ms'
          }}
        >
          <ChevronRight
            size={14}
            style={{
              transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
              transition: 'transform 150ms'
            }}
          />
        </button>
      </div>

      {expanded && (
        <div
          style={{
            padding: '0 14px 12px 52px',
            borderTop: '1px solid var(--border)'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            style={{
              fontFamily: 'JetBrains Mono, Menlo, monospace',
              fontSize: 11,
              color: 'var(--text-primary)',
              background: 'rgba(90, 90, 180, 0.04)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              padding: '8px 10px',
              marginTop: 8,
              wordBreak: 'break-all',
              lineHeight: 1.6
            }}
          >
            {event.content}
          </div>

          {event.guardrailReason && (
            <div
              style={{
                marginTop: 8,
                padding: '7px 10px',
                background: 'var(--accent-violet-light)',
                border: '1px solid rgba(90, 90, 180, 0.2)',
                borderRadius: 6,
                fontSize: 11,
                color: 'var(--accent-violet)',
                lineHeight: 1.5
              }}
            >
              <span style={{ fontWeight: 600 }}>Guardrail: </span>
              {event.guardrailReason}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
