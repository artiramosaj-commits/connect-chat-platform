import { useParams, useNavigate } from 'react-router-dom'
import { useServerStore } from '../store/serverStore'
import { useEffect } from 'react'
import type { ServerDetail } from '../types'
import { HiHashtag, HiUserGroup, HiLink } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function ServerPage() {
  const { serverId } = useParams()
  const navigate = useNavigate()
  const { currentServer, fetchServer, members } = useServerStore()

  useEffect(() => { if (serverId) fetchServer(serverId) }, [serverId])

  if (!currentServer) return null

  return (
    <div className="flex-1 flex" style={{ background: 'var(--bg-primary)' }}>
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="text-center max-w-lg">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl font-bold text-white">{currentServer.name.charAt(0)}</span>
          </div>
          <h1 className="auth-title" style={{ marginBottom: 8 }}>{currentServer.name}</h1>
          {currentServer.description && (
            <p className="auth-subtitle" style={{ marginBottom: 16 }}>{currentServer.description}</p>
          )}
          <p className="text-xs mb-6" style={{ color: 'var(--text-tertiary)' }}>
            {currentServer.memberCount} members · Created {new Date(currentServer.createdAt).toLocaleDateString()}
          </p>

          <div className="card-stats inline-flex items-center gap-3 mx-auto" style={{ marginBottom: 24 }}>
            <HiLink size={18} style={{ color: 'var(--color-info)' }} />
            <code className="input-field inline-block w-auto px-3 py-1.5 text-sm font-mono" style={{ color: 'var(--color-info)' }}>
              {currentServer.inviteCode}
            </code>
            <button
              onClick={() => { navigator.clipboard.writeText(currentServer.inviteCode); toast.success('Invite code copied!') }}
              className="btn btn-primary btn-sm"
            >
              Copy
            </button>
          </div>

          <div className="pb-2 mb-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
            <span className="sidebar-label" style={{ marginBottom: 0, padding: 0 }}>Channels</span>
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {(currentServer as unknown as ServerDetail).channels?.filter((c: { type: string }) => c.type === 'TEXT').slice(0, 8).map((channel: { id: string; name: string }) => (
              <button
                key={channel.id}
                onClick={() => navigate(`/servers/${serverId}/channels/${channel.id}`)}
                className="channel-item"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', padding: '10px 16px' }}
              >
                <HiHashtag size={16} style={{ color: 'var(--color-info)' }} />
                <span>{channel.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="members-panel">
        <div className="members-header"><HiUserGroup size={14} /> Members — {members.length}</div>
        <div className="space-y-1">
          {members.map((member) => (
            <div key={member.id} className="member-item">
              <div className="relative">
                <img
                  src={member.avatarUrl || `https://ui-avatars.com/api/?name=${member.username}&background=7c3aed&color=fff`}
                  alt={member.username}
                  className="w-8 h-8 rounded-xl"
                />
                <span className={`status-dot ${member.status === 'ONLINE' ? 'online' : 'offline'}`} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: member.roleColor || 'var(--text-primary)' }}>
                  {member.displayName}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
