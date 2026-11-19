import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useThemeStore } from '../../store/themeStore'
import { HiMicrophone, HiVideoCamera, HiVolumeUp, HiCog, HiStatusOnline, HiTerminal, HiSun, HiMoon, HiCheck, HiLogout } from 'react-icons/hi'

interface Props { onOpenShortcuts: () => void }

export default function BottomBar({ onOpenShortcuts }: Props) {
  const { user, logout } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()
  const [micOn, setMicOn] = useState(false)
  const [camOn, setCamOn] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [statusOpen, setStatusOpen] = useState(false)
  const [status, setStatus] = useState<'online' | 'idle' | 'dnd' | 'offline'>('online')

  const statusColors = { online: 'var(--color-success)', idle: 'var(--color-warning)', dnd: 'var(--color-error)', offline: 'var(--color-neutral-500)' }
  const statusLabels = { online: 'Online', idle: 'Idle', dnd: 'Do Not Disturb', offline: 'Invisible' }

  return (
    <footer className="bottom-bar">
      <div className="bottom-bar-left">
        <div className="bottom-bar-user" onClick={() => setStatusOpen(!statusOpen)}>
          <div className="bottom-bar-avatar" style={{ background: `linear-gradient(135deg, ${statusColors[status]}, var(--color-primary))` }}>
            {user?.displayName?.charAt(0)?.toUpperCase() || 'U'}
            <span className="bottom-bar-status-dot" style={{ background: statusColors[status] }} />
          </div>
          <div className="bottom-bar-user-info">
            <span className="bottom-bar-username">{user?.displayName || 'User'}</span>
            <span className="bottom-bar-status-text">{statusLabels[status]}</span>
          </div>
        </div>
        {statusOpen && (
          <div className="bottom-bar-status-menu">
            {(['online', 'idle', 'dnd', 'offline'] as const).map(s => (
              <button key={s} className={`bottom-bar-status-item ${status === s ? 'active' : ''}`} onClick={() => { setStatus(s); setStatusOpen(false) }}>
                <span className="status-menu-dot" style={{ background: statusColors[s] }} />
                <span>{statusLabels[s]}</span>
                {status === s && <HiCheck className="status-menu-check" />}
              </button>
            ))}
            <button className="bottom-bar-status-item" onClick={() => { setStatusOpen(false); logout() }}>
              <HiLogout size={14} />
              <span>Log Out</span>
            </button>
          </div>
        )}
      </div>
      <div className="bottom-bar-center">
        <div className="bottom-bar-controls">
          <button className={`bottom-bar-ctrl ${!micOn ? 'muted' : ''}`} onClick={() => setMicOn(!micOn)} title="Microphone">
            <HiMicrophone size={16} />
          </button>
          <button className={`bottom-bar-ctrl ${!camOn ? 'muted' : ''}`} onClick={() => setCamOn(!camOn)} title="Camera">
            <HiVideoCamera size={16} />
          </button>
          <button className={`bottom-bar-ctrl ${!soundOn ? 'muted' : ''}`} onClick={() => setSoundOn(!soundOn)} title="Sound">
            <HiVolumeUp size={16} />
          </button>
        </div>
        <div className="bottom-bar-connection">
          <HiStatusOnline size={12} />
          <span>Excellent</span>
        </div>
      </div>
      <div className="bottom-bar-right">
        <button className="bottom-bar-ctrl" onClick={onOpenShortcuts} title="Keyboard Shortcuts"><HiTerminal size={16} /></button>
        <button className="bottom-bar-ctrl" onClick={toggleTheme} title="Toggle Theme">{theme === 'dark' ? <HiSun size={16} /> : <HiMoon size={16} />}</button>
        <button className="bottom-bar-ctrl" title="Settings"><HiCog size={16} /></button>
      </div>
    </footer>
  )
}
