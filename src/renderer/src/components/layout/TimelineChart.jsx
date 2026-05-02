import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { useChartData } from '../../hooks/useChartData'

export function TimelineChart({ events }) {
  const data = useChartData(events)

  return (
    <div
      style={{
        height: '38vh',
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
        position: 'relative',
        padding: '10px 0 0 0'
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 10,
          right: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          zIndex: 2
        }}
      >
        <div
          className="animate-pulse-dot"
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#e5404a'
          }}
        />
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: '#e5404a'
          }}
        >
          LIVE
        </span>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gradAllowed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#5a5ab4" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#5a5ab4" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="gradWarned" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#e09417" stopOpacity={0.5} />
              <stop offset="95%" stopColor="#e09417" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="gradBlocked" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#e5404a" stopOpacity={0.7} />
              <stop offset="95%" stopColor="#e5404a" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <XAxis dataKey="label" hide />
          <YAxis tick={{ fontSize: 10, fill: '#6b6b8a' }} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              fontSize: 11,
              boxShadow: 'var(--shadow-md)'
            }}
            labelStyle={{ color: 'var(--text-muted)', marginBottom: 4 }}
          />
          <Area
            type="monotone"
            dataKey="ALLOWED"
            stackId="1"
            stroke="#5a5ab4"
            strokeWidth={1.5}
            fill="url(#gradAllowed)"
          />
          <Area
            type="monotone"
            dataKey="WARNED"
            stackId="1"
            stroke="#e09417"
            strokeWidth={1.5}
            fill="url(#gradWarned)"
          />
          <Area
            type="monotone"
            dataKey="BLOCKED"
            stackId="1"
            stroke="#e5404a"
            strokeWidth={1.5}
            fill="url(#gradBlocked)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
