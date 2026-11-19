import { useNavigate, useLocation, useParams } from 'react-router-dom'
import { useServerStore } from '../../store/serverStore'
import { useChatStore } from '../../store/chatStore'
import { HiSearch, HiHashtag, HiPlus, HiDotsHorizontal } from 'react-icons/hi'

type AppModule = 'activity' | 'chat' | 'teams' | 'files' | 'calendar' | 'meet'

interface Props { activeModule: AppModule; onToggle: () => void }

export default function AppSidebar({ activeModule }: Props) {
  const navigate = useNavigate()
  const location = useLocation()
  const { serverId } = useParams()
  const { servers, channels } = useServerStore()
  const { conversations } = useChatStore()

  if (activeModule === 'chat') {
    return (
      <aside className="app-sidebar">
        <div className="app-sidebar-header">
          <span className="app-sidebar-title">Direct Messages</span>
          <div className="app-sidebar-actions">
            <button className="sidebar-icon-btn"><HiSearch size={16} /></button>
          </div>
        </div>
        <div className="app-sidebar-content">
          {conversations.map(conv => (
            <button key={conv.id} onClick={() => navigate(`/dm/${conv.otherUserId}`)}
              className={`sidebar-conversation-item ${location.pathname.includes(`/dm/${conv.id}`) ? 'active' : ''}`}>
              <div className="conversation-avatar">{conv.otherDisplayName?.charAt(0) || '?'}</div>
              <div className="conversation-info">
                <span className="conversation-name">{conv.otherDisplayName || 'Unknown'}</span>
                <span className="conversation-status">{conv.lastMessage?.slice(0, 40) || 'No messages'}</span>
              </div>
            </button>
          ))}
          {conversations.length === 0 && (
            <div className="sidebar-empty">No conversations yet</div>
          )}
        </div>
      </aside>
    )
  }

  if (activeModule === 'teams') {
    const currentServer = servers.find(s => s.id === serverId)
    const textChannels = channels.filter(c => c.type === 'TEXT')
    return (
      <aside className="app-sidebar">
        <div className="app-sidebar-header">
          <span className="app-sidebar-title">{currentServer?.name || 'Teams'}</span>
          <div className="app-sidebar-actions">
            <button className="sidebar-icon-btn"><HiDotsHorizontal size={16} /></button>
          </div>
        </div>
        <div className="app-sidebar-content">
          <div className="sidebar-group">
            <div className="sidebar-group-label">Servers</div>
            {servers.map(s => (
              <button key={s.id} onClick={() => navigate(`/servers/${s.id}`)}
                className={`sidebar-conversation-item ${serverId === s.id ? 'active' : ''}`}>
                <div className="server-mini-icon">{s.name.charAt(0)}</div>
                <span>{s.name}</span>
              </button>
            ))}
            <button className="sidebar-conversation-item" onClick={() => navigate('/explore')}>
              <HiPlus size={14} />
              <span>Browse servers</span>
            </button>
          </div>
          {currentServer && (
            <div className="sidebar-group">
              <div className="sidebar-group-label">Channels</div>
              {textChannels.map(ch => (
                <button key={ch.id} onClick={() => navigate(`/servers/${serverId}/channels/${ch.id}`)}
                  className={`sidebar-conversation-item ${location.pathname.includes(ch.id) ? 'active' : ''}`}>
                  <HiHashtag size={14} />
                  <span>{ch.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>
    )
  }

  if (activeModule === 'files') {
    return (
      <aside className="app-sidebar">
        <div className="app-sidebar-header">
          <span className="app-sidebar-title">Files</span>
        </div>
        <div className="app-sidebar-content">
          <div className="sidebar-group">
            <div className="sidebar-group-label">Categories</div>
            {['Images', 'Documents', 'Code', 'Archives', 'Audio', 'Video'].map(cat => (
              <button key={cat} className="sidebar-conversation-item">
                <span>{cat}</span>
              </button>
            ))}
          </div>
          <div className="sidebar-group">
            <div className="sidebar-group-label">Recent</div>
            {['Shared with me', 'Starred', 'Trash'].map(cat => (
              <button key={cat} className="sidebar-conversation-item">
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>
    )
  }

  return (
    <aside className="app-sidebar">
      <div className="app-sidebar-header">
        <span className="app-sidebar-title capitalize">{activeModule}</span>
      </div>
      <div className="app-sidebar-content">
        <div className="sidebar-empty">Select something to view</div>
      </div>
    </aside>
  )
}
