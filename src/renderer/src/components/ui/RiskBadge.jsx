const LEVEL_STYLES = {
  LOW: { color: '#16a34a', background: '#dcfce7', border: '1px solid #bbf7d0' },
  MEDIUM: { color: '#d97706', background: '#fef3c7', border: '1px solid #fde68a' },
  HIGH: { color: '#dc2626', background: '#fee2e2', border: '1px solid #fecaca' },
  CRITICAL: { color: '#b91c1c', background: '#fee2e2', border: '1px solid #f87171' }
}

export function RiskBadge({ level, size = 'sm' }) {
  const styles = LEVEL_STYLES[level] || LEVEL_STYLES.LOW
  const isCritical = level === 'CRITICAL'

  return (
    <span
      className={isCritical ? 'animate-pulse-badge' : ''}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: size === 'lg' ? '4px 10px' : '2px 7px',
        borderRadius: '4px',
        fontSize: size === 'lg' ? '13px' : '11px',
        fontWeight: 600,
        letterSpacing: '0.02em',
        lineHeight: 1.4,
        ...styles
      }}
    >
      {level}
    </span>
  )
}
