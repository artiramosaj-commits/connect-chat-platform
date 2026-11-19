export default function KeyboardShortcuts({ onClose }: { onClose: () => void }) {
  const shortcuts = [
    { keys: 'Cmd+K', action: 'Command palette' },
    { keys: 'G then H', action: 'Go to Home' },
    { keys: 'G then F', action: 'Go to Friends' },
    { keys: 'G then M', action: 'Go to Messages' },
    { keys: 'G then D', action: 'Go to Dashboard' },
    { keys: 'G then E', action: 'Go to Explore' },
    { keys: 'G then A', action: 'Toggle AI Assistant' },
    { keys: 'G then T', action: 'Toggle theme' },
    { keys: '?', action: 'Show keyboard shortcuts' },
    { keys: 'Escape', action: 'Close modal / palette' },
    { keys: 'Up/Down', action: 'Navigate results' },
  ]
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative w-full max-w-md p-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Keyboard Shortcuts</h2>
        <div className="space-y-2">
          {shortcuts.map(s => (
            <div key={s.keys} className="flex items-center justify-between py-1.5">
              <span className="text-sm text-[var(--text-secondary)]">{s.action}</span>
              <kbd className="text-xs font-mono bg-[var(--bg-elevated)] px-2 py-0.5 rounded text-[var(--text-tertiary)]">{s.keys}</kbd>
            </div>
          ))}
        </div>
        <button className="btn btn-primary w-full mt-6" onClick={onClose}>Got it</button>
      </div>
    </div>
  )
}
