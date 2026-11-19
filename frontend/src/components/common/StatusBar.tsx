import { useEffect, useState } from 'react'
import { HiSearch, HiBell, HiSparkles, HiTemplate, HiStatusOnline } from 'react-icons/hi'

interface Props {
  onSearch: () => void
  onToggleContext: () => void
  onToggleGemini: () => void
  activeModule: string
}

export default function StatusBar({ onSearch, onToggleContext, onToggleGemini }: Props) {
  const [time, setTime] = useState(new Date())
  const [connectionQuality] = useState<'excellent' | 'good' | 'poor'>('excellent')

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  const formatTime = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <header className="status-bar">
      <div className="status-bar-left">
        <span className="status-bar-time">{formatTime(time)}</span>
        <span className={`status-bar-connection quality-${connectionQuality}`} title={`Connection: ${connectionQuality}`}>
          <HiStatusOnline size={12} />
        </span>
      </div>
      <div className="status-bar-center">
        <div className="status-bar-search" onClick={onSearch}>
          <HiSearch size={14} />
          <span>Search anything...</span>
          <kbd>⌘K</kbd>
        </div>
      </div>
      <div className="status-bar-right">
        <button className="status-bar-btn" onClick={onToggleGemini} title="AI Assistant"><HiSparkles size={16} /></button>
        <button className="status-bar-btn" title="Notifications"><HiBell size={16} /></button>
        <button className="status-bar-btn" onClick={onToggleContext} title="Toggle panel"><HiTemplate size={16} /></button>
      </div>
    </header>
  )
}
