import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useServerStore } from '../store/serverStore'
import { serverApi } from '../lib/api'
import type { Server } from '../types'
import { HiGlobe, HiSearch, HiUserGroup, HiLockClosed, HiPlus } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function ExplorePage() {
  const navigate = useNavigate()
  const { createServer } = useServerStore()
  const [servers, setServers] = useState<Server[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [serverName, setServerName] = useState('')
  const [serverDesc, setServerDesc] = useState('')

  useEffect(() => { loadServers() }, [])

  const loadServers = async () => {
    setLoading(true)
    try { const { data } = await serverApi.search(''); setServers(data) }
    catch { setServers([]) }
    setLoading(false)
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) { loadServers(); return }
    setSearching(true)
    try { const { data } = await serverApi.search(searchQuery); setServers(data) }
    catch { toast.error('Search failed') }
    setSearching(false)
  }

  const handleJoin = async (inviteCode: string) => {
    try {
      await serverApi.join(inviteCode)
      toast.success('Joined server!')
      loadServers()
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed to join server') }
  }

  const handleCreate = async () => {
    if (!serverName.trim()) return
    try {
      const server = await createServer(serverName.trim(), serverDesc.trim() || undefined)
      setShowCreateModal(false); setServerName(''); setServerDesc('')
      navigate(`/servers/${server.id}`)
      toast.success('Server created!')
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed to create server') }
  }

  return (
    <div className="layout-main overflow-y-auto">
      <div className="friends-header" style={{ background: 'var(--bg-surface)' }}>
        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
          <HiGlobe className="text-white" size={14} />
        </div>
        <span className="font-semibold text-sm">Explore Servers</span>
        <button onClick={() => setShowCreateModal(true)} className="btn btn-primary btn-sm ml-auto flex items-center gap-1">
          <HiPlus size={14} /> Create
        </button>
      </div>

      <div className="search-bar">
        <div className="flex gap-2 max-w-md">
          <input className="input-field text-sm flex-1" placeholder="Search servers..." value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
          <button className="btn btn-primary btn-sm" onClick={handleSearch} disabled={searching}><HiSearch size={16} /></button>
        </div>
      </div>

      <div className="flex-1 p-4">
        {loading ? (
          <div className="explore-grid">
            {[1,2,3,4,5,6].map((i) => (
              <div key={i} className="explore-skeleton">
                <div className="w-12 h-12 rounded-xl skeleton mb-3" />
                <div className="h-4 rounded w-2/3 mb-2 skeleton" />
                <div className="h-3 rounded w-1/2 skeleton" />
              </div>
            ))}
          </div>
        ) : servers.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <HiGlobe size={48} className="mx-auto mb-4" style={{ color: 'var(--text-tertiary)' }} />
              <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>No servers found</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Create your own or search for public servers</p>
            </div>
          </div>
        ) : (
          <div className="explore-grid">
            {servers.map((server) => (
              <div key={server.id} className="card-stats group">
                <div className="flex items-start gap-4">
                  <div className="server-icon" style={{ width: 48, height: 48, fontSize: 18 }}>
                    {server.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{server.name}</h3>
                    {server.description && <p className="text-sm truncate mt-0.5" style={{ color: 'var(--text-tertiary)' }}>{server.description}</p>}
                    <div className="flex items-center gap-3 mt-2 text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      <span className="flex items-center gap-1"><HiUserGroup size={14} />{server.memberCount}</span>
                      {server.isPublic
                        ? <span className="flex items-center gap-1" style={{ color: 'var(--color-success)' }}><HiGlobe size={12} />Public</span>
                        : <span className="flex items-center gap-1" style={{ color: 'var(--color-warning)' }}><HiLockClosed size={12} />Private</span>}
                    </div>
                  </div>
                </div>
                <button onClick={() => handleJoin(server.inviteCode)} className="btn btn-primary btn-sm w-full mt-4">Join Server</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal w-96 animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Create Server</h2>
            <input className="input-field mb-3" placeholder="Server name" value={serverName} onChange={(e) => setServerName(e.target.value)} autoFocus />
            <textarea className="input-field mb-4 resize-none" placeholder="Description (optional)" value={serverDesc} onChange={(e) => setServerDesc(e.target.value)} rows={2} />
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setShowCreateModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={!serverName.trim()}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
