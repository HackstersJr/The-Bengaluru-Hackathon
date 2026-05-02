import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/appStore'
import { Titlebar } from '../components/layout/Titlebar'

function ModeCard({ title, subtitle, description, features, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        flex: 1,
        maxWidth: 320,
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '28px 24px',
        cursor: 'pointer',
        boxShadow: 'var(--shadow-sm)',
        transition: 'transform 150ms, box-shadow 150ms'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.boxShadow = 'var(--shadow-md)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
      }}
    >
      <div
        style={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.08em',
          color: 'var(--accent-violet)',
          background: 'var(--accent-violet-light)',
          padding: '3px 8px',
          borderRadius: 4,
          display: 'inline-block',
          marginBottom: 12
        }}
      >
        {subtitle}
      </div>
      <h2
        style={{
          fontSize: 20,
          fontWeight: 700,
          color: 'var(--text-primary)',
          marginBottom: 8,
          letterSpacing: '-0.01em'
        }}
      >
        {title}
      </h2>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 16 }}>
        {description}
      </p>
      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {features.map((f, i) => (
          <li
            key={i}
            style={{
              fontSize: 12,
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: 6
            }}
          >
            <span style={{ color: 'var(--accent-violet)', fontSize: 14 }}>✓</span>
            {f}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Landing() {
  const navigate = useNavigate()
  const setMode = useAppStore((s) => s.setMode)

  const handleSelect = (mode, path) => {
    setMode(mode)
    navigate(path)
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: 'var(--bg-base)',
        overflow: 'hidden'
      }}
    >
      <Titlebar />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 40,
          padding: 40
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <h1
            style={{
              fontSize: 36,
              fontWeight: 700,
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
              marginBottom: 8
            }}
          >
            Sentinel
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
            AI Security Monitoring Suite · Real-time guardrail enforcement
          </p>
        </div>

        <div style={{ display: 'flex', gap: 20, width: '100%', maxWidth: 680 }}>
          <ModeCard
            title="Developer Mode"
            subtitle="AGENT MONITORING"
            description="Monitor AI coding agents in real-time. Detect and block dangerous tool calls, shell commands, and file access attempts."
            features={[
              'Shell command interception',
              'File system access control',
              'Tool call guardrails',
              'Syscall monitoring'
            ]}
            onClick={() => handleSelect('developer', '/dev')}
          />
          <ModeCard
            title="Application Mode"
            subtitle="USER MONITORING"
            description="Protect your LLM app users from prompt injection, data exfiltration, and policy violations in production."
            features={[
              'Prompt injection detection',
              'SQL injection prevention',
              'User risk scoring',
              'Instant block/unblock'
            ]}
            onClick={() => handleSelect('business', '/biz')}
          />
        </div>

        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Select a monitoring mode to begin · All events are simulated
        </p>
      </div>
    </div>
  )
}
