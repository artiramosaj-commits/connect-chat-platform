import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { HiSearch, HiHome, HiUserGroup, HiMail, HiChartBar, HiGlobe, HiHashtag, HiShieldCheck, HiSparkles, HiMoon, HiSun, HiTerminal } from 'react-icons/hi'
import { useServerStore } from '../../store/serverStore'
import { useThemeStore } from '../../store/themeStore'

interface Command {
  id: string
  label: string
  description?: string
  icon?: React.ReactNode
  action: () => void
  shortcut?: string
  category: string
}

export default function CommandPalette({ onClose, onShowShortcuts }: { onClose: () => void; onShowShortcuts?: () => void }) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { servers } = useServerStore()
  const { channels } = useServerStore()
  const { theme, toggleTheme } = useThemeStore()

  const commands: Command[] = [
    { id: 'home', label: 'Home', icon: <HiHome size={16} />, action: () => navigate('/'), category: 'Navigation', shortcut: 'G H' },
    { id: 'friends', label: 'Friends', icon: <HiUserGroup size={16} />, action: () => navigate('/friends'), category: 'Navigation', shortcut: 'G F' },
    { id: 'messages', label: 'Messages', icon: <HiMail size={16} />, action: () => navigate('/dm'), category: 'Navigation', shortcut: 'G M' },
    { id: 'dashboard', label: 'Dashboard', icon: <HiChartBar size={16} />, action: () => navigate('/dashboard'), category: 'Navigation', shortcut: 'G D' },
    { id: 'explore', label: 'Explore Servers', icon: <HiGlobe size={16} />, action: () => navigate('/explore'), category: 'Navigation', shortcut: 'G E' },
    { id: 'admin', label: 'Admin Panel', icon: <HiShieldCheck size={16} />, action: () => navigate('/admin'), category: 'Navigation' },
    { id: 'gemini', label: 'Toggle AI Assistant', icon: <HiSparkles size={16} />, action: () => { document.dispatchEvent(new CustomEvent('toggle-gemini')) }, category: 'Actions', shortcut: 'G A' },
    { id: 'theme', label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode', icon: theme === 'dark' ? <HiSun size={16} /> : <HiMoon size={16} />, action: () => toggleTheme(), category: 'Actions', shortcut: 'G T' },
    { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: <HiTerminal size={16} />, action: () => onShowShortcuts?.(), category: 'Actions' },
  ]

  servers.forEach(server => {
    commands.push({
      id: `server-${server.id}`, label: `Go to ${server.name}`, icon: <div className="command-server-icon">{server.name.charAt(0)}</div>,
      action: () => navigate(`/servers/${server.id}`), category: 'Servers'
    })
  })

  channels.forEach(channel => {
    commands.push({
      id: `channel-${channel.id}`, label: `# ${channel.name}`, icon: <HiHashtag size={16} />,
      action: () => navigate(`/servers/${channel.serverId}/channels/${channel.id}`), category: 'Channels'
    })
  })

  const filtered = query.trim()
    ? commands.filter(c =>
        c.label.toLowerCase().includes(query.toLowerCase()) ||
        c.category.toLowerCase().includes(query.toLowerCase())
      )
    : commands

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex(i => Math.min(i + 1, filtered.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex(i => Math.max(i - 1, 0)) }
    if (e.key === 'Enter' && filtered[selectedIndex]) { filtered[selectedIndex].action(); onClose() }
    if (e.key === 'Escape') onClose()
  }, [filtered, selectedIndex, onClose])

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh]" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl shadow-2xl overflow-hidden animate-fade-in" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-color)]">
          <HiSearch size={18} className="text-[var(--text-tertiary)]" />
          <input ref={inputRef} value={query} onChange={e => { setQuery(e.target.value); setSelectedIndex(0) }}
            onKeyDown={handleKeyDown} placeholder="Search commands, servers, channels..."
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)]" />
          <kbd className="text-[11px] text-[var(--text-tertiary)] bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded font-mono">ESC</kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-[var(--text-tertiary)]">No results for "{query}"</p>
            </div>
          )}
          {(() => {
            let lastCategory = ''
            return filtered.map((cmd, i) => {
              const showCategory = cmd.category !== lastCategory
              lastCategory = cmd.category
              return (
                <div key={cmd.id}>
                  {showCategory && (
                    <div className="command-category">{cmd.category}</div>
                  )}
                  <button
                    className={`command-item ${i === selectedIndex ? 'selected' : ''}`}
                    onClick={() => { cmd.action(); onClose() }}
                    onMouseEnter={() => setSelectedIndex(i)}
                  >
                    <span className="command-item-icon">{cmd.icon}</span>
                    <span className="command-item-label">{cmd.label}</span>
                    {cmd.shortcut && <kbd className="command-shortcut">{cmd.shortcut}</kbd>}
                  </button>
                </div>
              )
            })
          })()}
        </div>
      </div>
    </div>
  )
}
