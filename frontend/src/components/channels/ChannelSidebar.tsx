import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useServerStore } from '../../store/serverStore'
import { serverApi } from '../../lib/api'
import { HiHashtag, HiVolumeUp, HiPlus, HiCog, HiUserGroup, HiTrash, HiLink, HiLogout, HiPencil } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function ChannelSidebar() {
  const navigate = useNavigate()
  const { serverId, channelId } = useParams()
  const { currentServer, fetchServer, channels, createChannel, deleteChannel, fetchServers, setCurrentServer } = useServerStore()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newChannelName, setNewChannelName] = useState('')
  const [newChannelType, setNewChannelType] = useState<'TEXT' | 'VOICE'>('TEXT')
  const [showServerSettings, setShowServerSettings] = useState(false)
  const [editServerName, setEditServerName] = useState('')
  const [editServerDesc, setEditServerDesc] = useState('')

  useEffect(() => {
    if (serverId) fetchServer(serverId)
  }, [serverId])

  useEffect(() => {
    fetchServers()
  }, [])

  if (!serverId || !currentServer) return null

  const textChannels = channels.filter((c) => c.type === 'TEXT')
  const voiceChannels = channels.filter((c) => c.type === 'VOICE')

  const handleCreateChannel = async () => {
    if (!newChannelName.trim()) return
    try {
      await createChannel(serverId, { name: newChannelName.trim(), type: newChannelType })
      setShowCreateModal(false)
      setNewChannelName('')
      fetchServer(serverId)
      toast.success(`#${newChannelName.trim()} created`)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create channel')
    }
  }

  const handleDeleteChannel = async (cId: string, name: string) => {
    if (!confirm(`Delete #${name}? This cannot be undone.`)) return
    try {
      await deleteChannel(serverId, cId)
      fetchServer(serverId)
      toast.success(`#${name} deleted`)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete channel')
    }
  }

  const openServerSettings = () => {
    setEditServerName(currentServer.name)
    setEditServerDesc(currentServer.description || '')
    setShowServerSettings(true)
  }

  const handleSaveServer = async () => {
    if (!editServerName.trim()) return
    try {
      const { data } = await serverApi.update(serverId, { name: editServerName.trim(), description: editServerDesc.trim() || undefined })
      setCurrentServer({ ...currentServer, ...data })
      fetchServers()
      toast.success('Server updated')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update server')
    }
  }

  const handleDeleteServer = async () => {
    if (!confirm(`Delete ${currentServer.name} permanently? This cannot be undone!`)) return
    try {
      await serverApi.delete(serverId)
      setShowServerSettings(false)
      navigate('/')
      toast.success('Server deleted')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete server')
    }
  }

  const handleLeaveServer = async () => {
    if (!confirm(`Leave ${currentServer.name}?`)) return
    try {
      await serverApi.leave(serverId)
      setShowServerSettings(false)
      navigate('/')
      toast.success(`Left ${currentServer.name}`)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to leave server')
    }
  }

  const copyInvite = () => {
    navigator.clipboard.writeText(currentServer.inviteCode)
    toast.success('Invite code copied!')
  }

  return (
    <>
      <div className="channel-sidebar">
        <div className="absolute top-0 left-0 right-0" style={{ height: 2, background: 'var(--accent)', opacity: 0.6 }} />

        <div className="channel-header">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'var(--accent)' }}>
              <span className="text-xs font-bold text-white">{currentServer.name.charAt(0)}</span>
            </div>
            <h2 className="font-semibold text-sm truncate">{currentServer.name}</h2>
          </div>
          <button className="btn-icon" onClick={openServerSettings}>
            <HiCog size={16} />
          </button>
        </div>

        <div className="channel-list space-y-4">
          {/* Text Channels */}
          <div className="channel-group">
            <div className="channel-group-header">
              <span className="channel-group-label">
                <HiHashtag size={12} /> Text Channels
              </span>
              <button className="btn-icon" style={{ width: 28, height: 28 }} onClick={() => setShowCreateModal(true)}>
                <HiPlus size={14} />
              </button>
            </div>
            {textChannels.map((channel) => (
              <div key={channel.id} className="group flex items-center">
                <button
                  onClick={() => navigate(`/servers/${serverId}/channels/${channel.id}`)}
                  className={`channel-item ${channel.id === channelId ? 'active' : ''} flex-1`}
                >
                  <HiHashtag size={15} className="flex-shrink-0" />
                  <span className="truncate">{channel.name}</span>
                </button>
                <button
                  onClick={() => handleDeleteChannel(channel.id, channel.name)}
                  className="channel-delete"
                  title="Delete channel"
                >
                  <HiTrash size={13} />
                </button>
              </div>
            ))}
            {textChannels.length === 0 && (
              <p className="text-xs px-3 py-1 italic" style={{ color: 'var(--text-tertiary)' }}>No text channels yet</p>
            )}
          </div>

          {/* Voice Channels */}
          <div className="channel-group">
            <div className="channel-group-header">
              <span className="channel-group-label">
                <HiVolumeUp size={12} /> Voice Channels
              </span>
              <button className="btn-icon" style={{ width: 28, height: 28 }} onClick={() => { setNewChannelType('VOICE'); setShowCreateModal(true) }}>
                <HiPlus size={14} />
              </button>
            </div>
            {voiceChannels.map((channel) => (
              <div key={channel.id} className="group flex items-center">
                <button className="channel-item flex-1">
                  <HiVolumeUp size={15} className="flex-shrink-0" style={{ color: 'var(--color-info)' }} />
                  <span className="truncate">{channel.name}</span>
                </button>
                <button
                  onClick={() => handleDeleteChannel(channel.id, channel.name)}
                  className="channel-delete"
                  title="Delete channel"
                >
                  <HiTrash size={13} />
                </button>
              </div>
            ))}
            {voiceChannels.length === 0 && (
              <p className="text-xs px-3 py-1 italic" style={{ color: 'var(--text-tertiary)' }}>No voice channels yet</p>
            )}
          </div>
        </div>

        {/* Members button */}
        <div className="p-2" style={{ borderTop: '1px solid var(--border-color)' }}>
          <button
            onClick={() => navigate(`/servers/${serverId}`)}
            className="channel-item justify-center"
          >
            <HiUserGroup size={16} />
            <span>{currentServer.memberCount} members</span>
          </button>
        </div>
      </div>

      {/* Create Channel Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal w-96 animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Create {newChannelType === 'TEXT' ? 'Text' : 'Voice'} Channel</h2>
            <div className="flex gap-2 mb-4">
              <button
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${newChannelType === 'TEXT' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setNewChannelType('TEXT')}
              >
                <HiHashtag size={16} className="inline mr-1" />Text
              </button>
              <button
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${newChannelType === 'VOICE' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setNewChannelType('VOICE')}
              >
                <HiVolumeUp size={16} className="inline mr-1" />Voice
              </button>
            </div>
            <input
              className="input-field mb-4"
              placeholder="channel-name"
              value={newChannelName}
              onChange={(e) => setNewChannelName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
              autoFocus
            />
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => { setShowCreateModal(false); setNewChannelName('') }}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateChannel} disabled={!newChannelName.trim()}>Create</button>
            </div>
          </div>
        </div>
      )}

      {/* Server Settings Modal */}
      {showServerSettings && (
        <div className="modal-overlay" onClick={() => setShowServerSettings(false)}>
          <div className="modal w-96 animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Server Settings</h2>

            <div className="space-y-4">
              <div className="form-group">
                <label>Server Name</label>
                <input className="input-field text-sm" value={editServerName} onChange={(e) => setEditServerName(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea className="input-field text-sm resize-none" value={editServerDesc} onChange={(e) => setEditServerDesc(e.target.value)} rows={2} />
              </div>
              <div className="form-group">
                <label>Invite Code</label>
                <div className="flex gap-2">
                  <input className="input-field flex-1 text-sm font-mono" value={currentServer.inviteCode} readOnly />
                  <button className="btn-icon" style={{ width: 'auto', padding: '0 12px' }} onClick={copyInvite}><HiLink size={16} /></button>
                </div>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                Created {new Date(currentServer.createdAt).toLocaleDateString()} · {currentServer.memberCount} members
              </p>
            </div>

            <div className="flex gap-2 justify-between mt-6 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
              <div className="flex gap-2">
                <button onClick={handleLeaveServer} className="btn btn-danger text-xs flex items-center gap-1"><HiLogout size={14} /> Leave</button>
                <button onClick={handleDeleteServer} className="btn btn-danger text-xs">Delete</button>
              </div>
              <div className="flex gap-2">
                <button className="btn btn-ghost" onClick={() => setShowServerSettings(false)}>Cancel</button>
                <button className="btn btn-primary flex items-center gap-1" onClick={handleSaveServer}><HiPencil size={14} /> Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
