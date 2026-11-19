import { HiChat, HiUserGroup, HiCalendar, HiCollection, HiVideoCamera, HiBell, HiSparkles } from 'react-icons/hi'

type AppModule = 'activity' | 'chat' | 'teams' | 'files' | 'calendar' | 'meet'

const modules: { id: AppModule; icon: typeof HiChat; label: string }[] = [
  { id: 'activity', icon: HiBell, label: 'Activity' },
  { id: 'chat', icon: HiChat, label: 'Chat' },
  { id: 'teams', icon: HiUserGroup, label: 'Teams' },
  { id: 'files', icon: HiCollection, label: 'Files' },
  { id: 'calendar', icon: HiCalendar, label: 'Calendar' },
  { id: 'meet', icon: HiVideoCamera, label: 'Meet' },
]

interface Props { activeModule: AppModule; onModuleChange: (m: AppModule) => void }

export default function QuickLaunchBar({ activeModule, onModuleChange }: Props) {
  return (
    <nav className="ql-bar">
      <div className="ql-bar-top">
        {modules.map(m => (
          <button key={m.id}
            className={`ql-bar-item ${activeModule === m.id ? 'active' : ''}`}
            onClick={() => onModuleChange(m.id)}
            title={m.label}
          >
            <m.icon size={20} />
          </button>
        ))}
      </div>
      <div className="ql-bar-bottom">
        <button className="ql-bar-item gemini-btn" onClick={() => document.dispatchEvent(new CustomEvent('toggle-gemini'))} title="AI Assistant">
          <HiSparkles size={18} />
        </button>
      </div>
    </nav>
  )
}
