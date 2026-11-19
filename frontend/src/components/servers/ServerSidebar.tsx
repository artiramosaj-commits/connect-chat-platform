import { useEffect, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { useServerStore } from '../../store/serverStore'
import { useAuthStore } from '../../store/authStore'
import { HiPlus, HiDownload, HiHome, HiUserGroup, HiMail, HiChartBar, HiGlobe, HiHashtag, HiChevronDown, HiChevronRight } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function ServerSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { serverId } = useParams()
  const { servers, fetchServers, channels } = useServerStore()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [serverName, setServerName] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [channelsExpanded, setChannelsExpanded] = useState(true)
  const { createServer, joinServer } = useServerStore()

  useEffect(() => { fetchServers() }, [])

  const handleCreate = async () => {
    try {
      const server = await createServer(serverName)
      setShowCreateModal(false); setServerName('')
      navigate(`/servers/${server.id}`)
      toast.success('Server created!')
    } catch (err: any) { toast.error(err.message || 'Failed to create server') }
  }

  const handleJoin = async () => {
    try {
      await joinServer(inviteCode)
      setShowJoinModal(false); setInviteCode('')
      toast.success('Joined server!')
    } catch (err: any) { toast.error(err.message || 'Failed to join server') }
  }

  const { user } = useAuthStore()

  const navItems = [
    { path: '/', icon: HiHome, label: 'Home' },
    { path: '/friends', icon: HiUserGroup, label: 'Friends' },
    { path: '/dm', icon: HiMail, label: 'Messages' },
    { path: '/dashboard', icon: HiChartBar, label: 'Dashboard' },
    { path: '/explore', icon: HiGlobe, label: 'Explore' },
    ...(user?.role === 'ADMIN' ? [{ path: '/admin', icon: HiChartBar, label: 'Admin' }] : []),
  ]

  const currentServer = servers.find(s => s.id === serverId)
  const textChannels = channels.filter((c) => c.type === 'TEXT')

  return (
    <div className="sidebar">
      {/* Navigation */}
      <div className="sidebar-section">
        <p className="sidebar-label">Navigation</p>
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`sidebar-item ${location.pathname === item.path ? 'active' : ''}`}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Servers */}
      <div className="sidebar-section">
        <div className="flex items-center justify-between px-3 mb-2">
          <p className="sidebar-label" style={{ marginBottom: 0, padding: 0 }}>Servers</p>
          <div className="flex gap-1">
            <button onClick={() => setShowCreateModal(true)} className="topbar-btn" title="Create Server">
              <HiPlus size={14} />
            </button>
            <button onClick={() => setShowJoinModal(true)} className="topbar-btn" title="Join Server">
              <HiDownload size={14} />
            </button>
          </div>
        </div>
        {servers.length === 0 ? (
          <p className="text-xs px-3 py-2 italic" style={{ color: 'var(--text-tertiary)' }}>No servers yet</p>
        ) : (
          <div className="space-y-0.5">
            {servers.map((server) => (
              <button
                key={server.id}
                onClick={() => navigate(`/servers/${server.id}`)}
                className={`server-item ${server.id === serverId ? 'active' : ''}`}
              >
                <div className="server-icon">
                  {server.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="truncate block">{server.name}</span>
                </div>
                <span className="server-count">{server.memberCount}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Channels for current server */}
      {currentServer && (
        <div>
          <button
            onClick={() => setChannelsExpanded(!channelsExpanded)}
            className="flex items-center gap-1.5 px-3 mb-2 sidebar-label hover:opacity-80 transition-all w-full"
            style={{ marginBottom: 8 }}
          >
            {channelsExpanded ? <HiChevronDown size={12} /> : <HiChevronRight size={12} />}
            Channels
          </button>
          {channelsExpanded && (
            <div className="space-y-0.5">
              {textChannels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => navigate(`/servers/${serverId}/channels/${channel.id}`)}
                  className="channel-item"
                >
                  <HiHashtag size={14} className="flex-shrink-0" />
                  <span className="truncate">{channel.name}</span>
                </button>
              ))}
              {textChannels.length === 0 && (
                <p className="text-xs px-3 py-1 italic" style={{ color: 'var(--text-tertiary)' }}>No channels</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Create Server Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal w-96" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Create Server</h2>
            <input
              className="input-field"
              placeholder="Server name" value={serverName} onChange={(e) => setServerName(e.target.value)} autoFocus />
            <div className="modal-actions">
              <button className="btn btn-ghost"
                onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button className="btn btn-primary"
                onClick={handleCreate} disabled={!serverName.trim()}>Create</button>
            </div>
          </div>
        </div>
      )}

      {/* Join Server Modal */}
      {showJoinModal && (
        <div className="modal-overlay" onClick={() => setShowJoinModal(false)}>
          <div className="modal w-96" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Join Server</h2>
            <input
              className="input-field"
              placeholder="Invite Code" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} autoFocus />
            <div className="modal-actions">
              <button className="btn btn-ghost"
                onClick={() => setShowJoinModal(false)}>Cancel</button>
              <button className="btn btn-primary"
                onClick={handleJoin} disabled={!inviteCode.trim()}>Join</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
