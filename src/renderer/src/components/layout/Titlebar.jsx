import { Minus, Square, X, ArrowLeft } from 'lucide-react'
import { useState } from 'react'

function ShieldIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )
}

export function Titlebar({ title = 'Sentinel', onBack }) {
  const [closeHover, setCloseHover] = useState(false)

  return (
    <div
      style={{
        height: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px 0 14px',
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
        WebkitAppRegion: 'drag',
        flexShrink: 0,
        userSelect: 'none'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        {onBack && (
          <button
            onClick={onBack}
            style={{
              width: 26,
              height: 26,
              borderRadius: 5,
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              WebkitAppRegion: 'no-drag'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-base)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <ArrowLeft size={14} />
          </button>
        )}
        <span style={{ color: 'var(--accent-violet)' }}>
          <ShieldIcon />
        </span>
        <span
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: 'var(--text-primary)',
            letterSpacing: '-0.01em'
          }}
        >
          {title}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          WebkitAppRegion: 'no-drag'
        }}
      >
        <button
          onClick={() => window.electronAPI?.minimize()}
          style={{
            width: 26,
            height: 26,
            borderRadius: 5,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)'
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-base)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Minus size={12} />
        </button>

        <button
          onClick={() => window.electronAPI?.maximize()}
          style={{
            width: 26,
            height: 26,
            borderRadius: 5,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)'
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-base)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Square size={11} />
        </button>

        <button
          onClick={() => window.electronAPI?.close()}
          style={{
            width: 26,
            height: 26,
            borderRadius: 5,
            border: 'none',
            background: closeHover ? '#e5404a' : 'transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: closeHover ? '#fff' : 'var(--text-muted)',
            transition: 'background 150ms, color 150ms'
          }}
          onMouseEnter={() => setCloseHover(true)}
          onMouseLeave={() => setCloseHover(false)}
        >
          <X size={12} />
        </button>
      </div>
    </div>
  )
}
