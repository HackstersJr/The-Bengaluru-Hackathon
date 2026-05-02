const CHIP_COLORS = {
  default: {
    background: 'var(--bg-surface)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border)'
  },
  red: {
    background: '#fee2e2',
    color: '#dc2626',
    border: '1px solid #fecaca'
  },
  amber: {
    background: '#fef3c7',
    color: '#d97706',
    border: '1px solid #fde68a'
  },
  green: {
    background: '#dcfce7',
    color: '#16a34a',
    border: '1px solid #bbf7d0'
  },
  violet: {
    background: 'var(--accent-violet-light)',
    color: 'var(--accent-violet)',
    border: '1px solid rgba(90, 90, 180, 0.2)'
  }
}

function Chip({ label, value, variant = 'default' }) {
  const styles = CHIP_COLORS[variant] || CHIP_COLORS.default
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '5px 12px',
        borderRadius: 20,
        boxShadow: 'var(--shadow-sm)',
        flexShrink: 0,
        ...styles
      }}
    >
      <span style={{ fontSize: 11, color: 'inherit', opacity: 0.7, fontWeight: 500 }}>
        {label}
      </span>
      <span style={{ fontSize: 13, fontWeight: 700, color: 'inherit' }}>{value}</span>
    </div>
  )
}

export function MetricsRow({ chips }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 14px',
        overflowX: 'auto',
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0
      }}
    >
      {chips.map((chip, i) => (
        <Chip key={i} {...chip} />
      ))}
    </div>
  )
}
