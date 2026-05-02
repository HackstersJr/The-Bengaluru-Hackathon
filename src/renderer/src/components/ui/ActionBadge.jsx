const ACTION_STYLES = {
  ALLOWED: { color: '#16a34a', background: '#dcfce7', border: '1px solid #bbf7d0' },
  WARNED: { color: '#d97706', background: '#fef3c7', border: '1px solid #fde68a' },
  BLOCKED: { color: '#dc2626', background: '#fee2e2', border: '1px solid #fecaca' }
}

export function ActionBadge({ action }) {
  const styles = ACTION_STYLES[action] || ACTION_STYLES.ALLOWED

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 7px',
        borderRadius: '4px',
        fontSize: '11px',
        fontWeight: 600,
        letterSpacing: '0.04em',
        lineHeight: 1.4,
        ...styles
      }}
    >
      {action}
    </span>
  )
}
