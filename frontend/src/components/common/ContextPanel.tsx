import { useState } from 'react'
import { HiX, HiUserGroup, HiBookmark, HiCollection, HiTrendingUp, HiSearch } from 'react-icons/hi'

interface Props { onClose: () => void }

type PanelTab = 'members' | 'pinned' | 'files' | 'activity'

export default function ContextPanel({ onClose }: Props) {
  const [activeTab, setActiveTab] = useState<PanelTab>('members')

  const tabs: { id: PanelTab; icon: typeof HiUserGroup; label: string }[] = [
    { id: 'members', icon: HiUserGroup, label: 'Members' },
    { id: 'pinned', icon: HiBookmark, label: 'Pinned' },
    { id: 'files', icon: HiCollection, label: 'Files' },
    { id: 'activity', icon: HiTrendingUp, label: 'Activity' },
  ]

  return (
    <aside className="context-panel">
      <div className="context-panel-header">
        <div className="context-panel-tabs">
          {tabs.map(tab => (
            <button key={tab.id}
              className={`context-panel-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              title={tab.label}
            >
              <tab.icon size={16} />
            </button>
          ))}
        </div>
        <button className="context-panel-close" onClick={onClose}>
          <HiX size={16} />
        </button>
      </div>
      <div className="context-panel-content">
        {activeTab === 'members' && (
          <div className="context-panel-section">
            <div className="context-panel-search">
              <HiSearch size={14} />
              <input placeholder="Find members..." />
            </div>
            <div className="context-panel-list">
              <div className="context-panel-empty">No members to display</div>
            </div>
          </div>
        )}
        {activeTab === 'pinned' && (
          <div className="context-panel-section">
            <div className="context-panel-empty">No pinned messages</div>
          </div>
        )}
        {activeTab === 'files' && (
          <div className="context-panel-section">
            <div className="context-panel-empty">No shared files</div>
          </div>
        )}
        {activeTab === 'activity' && (
          <div className="context-panel-section">
            <div className="context-panel-empty">No recent activity</div>
          </div>
        )}
      </div>
    </aside>
  )
}
