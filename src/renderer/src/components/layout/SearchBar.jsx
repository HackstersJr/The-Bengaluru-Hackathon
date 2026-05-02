import { Search } from 'lucide-react'

export function SearchBar({ value, onChange, placeholder = 'Search events...' }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 14px',
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
        gap: 10
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flex: 1,
          background: 'var(--bg-base)',
          border: '1px solid var(--border)',
          borderRadius: 6,
          padding: '5px 10px'
        }}
      >
        <Search size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            background: 'none',
            border: 'none',
            outline: 'none',
            fontSize: 12,
            color: 'var(--text-primary)',
            flex: 1,
            width: '100%'
          }}
        />
      </div>

      <span
        style={{
          fontSize: 11,
          color: 'var(--text-muted)',
          flexShrink: 0,
          whiteSpace: 'nowrap'
        }}
      >
        Sort by: Event Type ▾
      </span>
    </div>
  )
}
