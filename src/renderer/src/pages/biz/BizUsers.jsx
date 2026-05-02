import { useState } from 'react'
import { ChevronUp, ChevronDown, Loader2 } from 'lucide-react'
import { useBizStore } from '../../store/bizStore'
import { sentinelAPI } from '../../services/api'
import { formatDistanceToNow } from 'date-fns'

function RiskBar({ score }) {
  const color = score > 75 ? '#e5404a' : score > 45 ? '#e09417' : '#16a34a'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div
        style={{
          width: 80,
          height: 5,
          background: 'var(--border)',
          borderRadius: 3,
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${score}%`,
            background: color,
            borderRadius: 3,
            transition: 'width 300ms'
          }}
        />
      </div>
      <span
        style={{
          fontSize: 12,
          fontWeight: 700,
          color,
          width: 24,
          textAlign: 'right'
        }}
      >
        {score}
      </span>
    </div>
  )
}

export function BizUsers() {
  const { users, blockUser, unblockUser } = useBizStore()
  const [sortAsc, setSortAsc] = useState(false)
  const [blockingId, setBlockingId] = useState(null)

  const sorted = [...users].sort((a, b) =>
    sortAsc ? a.riskScore - b.riskScore : b.riskScore - a.riskScore
  )

  const handleBlock = async (user) => {
    setBlockingId(user.id)
    // Optimistic update immediately
    if (user.isBlocked) unblockUser(user.id)
    else blockUser(user.id)

    // Also call backend if connected (fire-and-forget)
    if (sentinelAPI.connected) {
      try {
        if (user.isBlocked) await sentinelAPI.unblockUser(user.id)
        else await sentinelAPI.blockUser(user.id)
      } catch {
        // backend call failed — optimistic state already set, leave it
      }
    }
    await new Promise((r) => setTimeout(r, 150))
    setBlockingId(null)
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: 12
        }}
      >
        <thead>
          <tr
            style={{
              background: 'var(--bg-elevated)',
              borderBottom: '1px solid var(--border)'
            }}
          >
            <th style={thStyle}>User</th>
            <th
              style={{ ...thStyle, cursor: 'pointer', userSelect: 'none' }}
              onClick={() => setSortAsc((v) => !v)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                Risk Score
                {sortAsc ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </div>
            </th>
            <th style={thStyle}>Requests</th>
            <th style={thStyle}>Incidents</th>
            <th style={thStyle}>Last Active</th>
            <th style={thStyle}>Status</th>
            <th style={thStyle}>Action</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((user) => (
            <tr
              key={user.id}
              style={{
                background: user.isBlocked ? 'rgba(229, 64, 74, 0.04)' : 'transparent',
                borderBottom: '1px solid var(--border)',
                transition: 'background 150ms'
              }}
            >
              <td style={tdStyle}>
                <div>
                  <div style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {user.id}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                    {user.ip}
                  </div>
                </div>
              </td>
              <td style={tdStyle}>
                <RiskBar score={user.riskScore} />
              </td>
              <td style={{ ...tdStyle, color: 'var(--text-muted)' }}>{user.requests.toLocaleString()}</td>
              <td style={{ ...tdStyle, color: user.incidents > 0 ? '#e5404a' : 'var(--text-muted)', fontWeight: user.incidents > 0 ? 600 : 400 }}>
                {user.incidents}
              </td>
              <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 11 }}>
                {formatDistanceToNow(new Date(user.lastActive), { addSuffix: true })}
              </td>
              <td style={tdStyle}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '2px 7px',
                    borderRadius: 4,
                    fontSize: 11,
                    fontWeight: 600,
                    background: user.isBlocked ? '#fee2e2' : '#dcfce7',
                    color: user.isBlocked ? '#dc2626' : '#16a34a',
                    border: user.isBlocked ? '1px solid #fecaca' : '1px solid #bbf7d0'
                  }}
                >
                  {user.isBlocked ? 'BLOCKED' : 'ACTIVE'}
                </span>
              </td>
              <td style={tdStyle}>
                <button
                  onClick={() => handleBlock(user)}
                  disabled={blockingId === user.id}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 5,
                    border: '1px solid #e5404a',
                    background: user.isBlocked ? '#e5404a' : 'transparent',
                    color: user.isBlocked ? '#fff' : '#e5404a',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: blockingId === user.id ? 'not-allowed' : 'pointer',
                    opacity: blockingId === user.id ? 0.7 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    transition: 'all 150ms'
                  }}
                >
                  {blockingId === user.id && <Loader2 size={10} style={{ animation: 'spin 1s linear infinite' }} />}
                  {user.isBlocked ? 'Unblock' : 'Block'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
      `}</style>
    </div>
  )
}

const thStyle = {
  padding: '8px 14px',
  textAlign: 'left',
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: '0.06em',
  color: 'var(--text-muted)'
}

const tdStyle = {
  padding: '10px 14px',
  verticalAlign: 'middle'
}
