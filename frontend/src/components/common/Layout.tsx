import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import StatusBar from './StatusBar'
import QuickLaunchBar from './QuickLaunchBar'
import AppSidebar from './AppSidebar'
import ContextPanel from './ContextPanel'
import BottomBar from './BottomBar'
import CommandPalette from './CommandPalette'
import KeyboardShortcuts from './KeyboardShortcuts'
import GeminiPanel from '../ai/GeminiPanel'

type AppModule = 'activity' | 'chat' | 'teams' | 'files' | 'calendar' | 'meet'

export default function Layout() {
  const [activeModule, setActiveModule] = useState<AppModule>('chat')
  const [contextPanelOpen, setContextPanelOpen] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [showGemini, setShowGemini] = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setShowCommandPalette(true) }
      if (e.key === '?' && !(e.target as HTMLElement)?.matches('input, textarea')) { e.preventDefault(); setShowShortcuts(true) }
      if ((e.metaKey || e.ctrlKey) && e.key === '.') { e.preventDefault(); setContextPanelOpen(p => !p) }
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') { e.preventDefault(); setSidebarOpen(p => !p) }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    const handler = () => setShowGemini(g => !g)
    document.addEventListener('toggle-gemini', handler)
    return () => document.removeEventListener('toggle-gemini', handler)
  }, [])

  return (
    <div className="app-shell">
      {showCommandPalette && <CommandPalette onClose={() => setShowCommandPalette(false)} onShowShortcuts={() => { setShowCommandPalette(false); setShowShortcuts(true) }} />}
      {showShortcuts && <KeyboardShortcuts onClose={() => setShowShortcuts(false)} />}

      <StatusBar
        onSearch={() => setShowCommandPalette(true)}
        onToggleContext={() => setContextPanelOpen(p => !p)}
        onToggleGemini={() => setShowGemini(g => !g)}
        activeModule={activeModule}
      />

      <div className="app-body">
        <QuickLaunchBar activeModule={activeModule} onModuleChange={setActiveModule} />

        {sidebarOpen && (
          <AppSidebar activeModule={activeModule} onToggle={() => setSidebarOpen(false)} />
        )}

        <main className="app-main">
          <Outlet context={{ activeModule, setContextPanelOpen, contextPanelOpen }} />
        </main>

        {contextPanelOpen && <ContextPanel onClose={() => setContextPanelOpen(false)} />}

        {showGemini && (
          <div className="app-right-panel">
            <GeminiPanel onClose={() => setShowGemini(false)} />
          </div>
        )}
      </div>

      <BottomBar onOpenShortcuts={() => setShowShortcuts(true)} />
    </div>
  )
}
