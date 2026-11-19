import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useServerStore } from '../store/serverStore'
import { HiChat, HiServer } from 'react-icons/hi'

export default function HomePage() {
  const navigate = useNavigate()
  const { servers, fetchServers, isLoading } = useServerStore()

  useEffect(() => { fetchServers() }, [])

  return (
    <div className="layout-main items-center justify-center">
      <div className="text-center max-w-md px-8">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-6">
          <HiChat size={36} className="text-white" />
        </div>

        <h1 className="auth-title" style={{ marginBottom: 8 }}>
          Welcome
        </h1>
        <p className="auth-subtitle" style={{ marginBottom: 32 }}>
          Select a server from the sidebar to start chatting, or create your own!
        </p>

        {isLoading ? (
          <div className="loading-dots justify-center">
            <span className="loading-dot" />
            <span className="loading-dot" />
            <span className="loading-dot" />
          </div>
        ) : servers.length === 0 ? (
          <div className="card-stats text-center">
            <HiServer size={32} className="mx-auto mb-3" style={{ color: 'var(--text-tertiary)' }} />
            <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>No servers yet. Create or join one to get started!</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="sidebar-label text-center" style={{ marginBottom: 12 }}>Your Servers</p>
            {servers.map((server) => (
              <button
                key={server.id}
                onClick={() => navigate(`/servers/${server.id}`)}
                className="channel-item p-4 w-full text-left flex items-center gap-3"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}
              >
                <div className="server-icon" style={{ width: 40, height: 40, fontSize: 14 }}>
                  {server.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{server.name}</p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{server.memberCount} members</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
