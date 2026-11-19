import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { adminApi } from '../lib/api'
import toast from 'react-hot-toast'
import {
  HiUsers, HiServer, HiChartBar, HiTrash, HiSearch,
  HiChatAlt2, HiGlobe,
} from 'react-icons/hi'

type Tab = 'users' | 'servers' | 'stats'

export default function AdminPage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<Tab>('users')
  const [users, setUsers] = useState<any[]>([])
  const [servers, setServers] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)

  const isAdmin = user?.role === 'ADMIN'

  useEffect(() => {
    if (!user) return
    if (user.role !== 'ADMIN') {
      navigate('/', { replace: true })
    }
  }, [user, navigate])

  const loadData = async () => {
    setLoading(true)
    try {
      if (activeTab === 'users') {
        const { data } = await adminApi.getUsers()
        setUsers(data.content)
      } else if (activeTab === 'servers') {
        const { data } = await adminApi.getServers()
        setServers(data.content)
      } else if (activeTab === 'stats') {
        const { data } = await adminApi.getStats()
        setStats(data)
      }
    } catch (err: any) {
      toast.error('Failed to load admin data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (isAdmin) loadData() }, [isAdmin, activeTab])

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Delete this user? This action cannot be undone.')) return
    try {
      await adminApi.deleteUser(id)
      setUsers((prev) => prev.filter((u) => u.id !== id))
      toast.success('User deleted')
    } catch { toast.error('Failed to delete user') }
  }

  const handleDeleteServer = async (id: string) => {
    if (!confirm('Delete this server? This action cannot be undone.')) return
    try {
      await adminApi.deleteServer(id)
      setServers((prev) => prev.filter((s) => s.id !== id))
      toast.success('Server deleted')
    } catch { toast.error('Failed to delete server') }
  }

  const filteredUsers = users.filter(
    (u) =>
      u.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (!user) {
    return (
      <div className="layout-main">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin w-6 h-6 border-2 rounded-full" style={{ borderColor: 'var(--color-primary) transparent var(--color-primary) var(--color-primary)' }} />
        </div>
      </div>
    )
  }
  if (user.role !== 'ADMIN') return null

  return (
    <div className="layout-main">
      <div className="admin-header" style={{ background: 'var(--bg-elevated)' }}>
        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
          <HiChartBar className="text-white" size={14} />
        </div>
        <span className="font-semibold text-sm">Admin Panel</span>
      </div>

      <div className="admin-tabs">
        {[
          { id: 'users' as Tab, label: 'Users', icon: HiUsers },
          { id: 'servers' as Tab, label: 'Servers', icon: HiServer },
          { id: 'stats' as Tab, label: 'Stats', icon: HiChartBar },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin w-6 h-6 border-2 rounded-full" style={{ borderColor: 'var(--color-primary) transparent var(--color-primary) var(--color-primary)' }} />
          </div>
        ) : (
          <>
            {activeTab === 'users' && (
              <div>
                <div className="admin-search">
                  <HiSearch size={16} style={{ color: 'var(--text-tertiary)' }} />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search users..."
                  />
                </div>
                <div className="overflow-x-auto">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th className="text-left py-2 px-3">User</th>
                        <th className="text-left py-2 px-3">Email</th>
                        <th className="text-left py-2 px-3">Status</th>
                        <th className="text-left py-2 px-3">Role</th>
                        <th className="text-left py-2 px-3">Joined</th>
                        <th className="text-right py-2 px-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="border-t" style={{ borderColor: 'var(--border-color)' }}>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={u.avatarUrl || `https://ui-avatars.com/api/?name=${u.username}&background=7c3aed&color=fff`}
                                className="w-8 h-8 rounded-lg"
                              />
                              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{u.displayName || u.username}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3" style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                          <td className="py-3 px-3">
                            <span className={`badge ${u.status === 'ONLINE' ? 'badge-success' : 'badge-neutral'}`}>
                              {u.status}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className={`badge ${u.role === 'ADMIN' ? 'badge-info' : 'badge-neutral'}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-xs" style={{ color: 'var(--text-tertiary)' }}>
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              className="btn-icon"
                              style={{ width: 28, height: 28 }}
                              title="Delete user"
                            >
                              <HiTrash size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredUsers.length === 0 && (
                        <tr><td colSpan={6} className="text-center py-8 text-sm" style={{ color: 'var(--text-tertiary)' }}>No users found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'servers' && (
              <div className="overflow-x-auto">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th className="text-left py-2 px-3">Name</th>
                      <th className="text-left py-2 px-3">Owner</th>
                      <th className="text-left py-2 px-3">Members</th>
                      <th className="text-left py-2 px-3">Created</th>
                      <th className="text-right py-2 px-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {servers.map((s) => (
                      <tr key={s.id} className="border-t" style={{ borderColor: 'var(--border-color)' }}>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            <div className="server-icon" style={{ width: 32, height: 32 }}>
                              {s.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{s.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3" style={{ color: 'var(--text-secondary)' }}>{s.ownerUsername}</td>
                        <td className="py-3 px-3" style={{ color: 'var(--text-secondary)' }}>{s.memberCount}</td>
                        <td className="py-3 px-3 text-xs" style={{ color: 'var(--text-tertiary)' }}>
                          {new Date(s.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleDeleteServer(s.id)}
                            className="btn-icon"
                            style={{ width: 28, height: 28 }}
                            title="Delete server"
                          >
                            <HiTrash size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {servers.length === 0 && (
                      <tr><td colSpan={5} className="text-center py-8 text-sm" style={{ color: 'var(--text-tertiary)' }}>No servers found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'stats' && stats && (
              <div className="admin-stats-grid">
                <div className="admin-stat-card">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(37,99,235,0.15)' }}>
                      <HiUsers size={20} style={{ color: 'var(--color-info)' }} />
                    </div>
                  </div>
                  <p className="card-stats-value">{stats.totalUsers}</p>
                  <p className="card-stats-label">Total Users</p>
                </div>
                <div className="admin-stat-card">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(34,197,94,0.15)' }}>
                      <HiServer size={20} style={{ color: 'var(--color-success)' }} />
                    </div>
                  </div>
                  <p className="card-stats-value">{stats.totalServers}</p>
                  <p className="card-stats-label">Total Servers</p>
                </div>
                <div className="admin-stat-card">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.15)' }}>
                      <HiChatAlt2 size={20} style={{ color: 'var(--color-secondary)' }} />
                    </div>
                  </div>
                  <p className="card-stats-value">{stats.totalMessages}</p>
                  <p className="card-stats-label">Total Messages</p>
                </div>
                <div className="admin-stat-card">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.15)' }}>
                      <HiGlobe size={20} style={{ color: 'var(--color-warning)' }} />
                    </div>
                  </div>
                  <p className="card-stats-value">{stats.activeUsersToday}</p>
                  <p className="card-stats-label">Active Users Today</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
