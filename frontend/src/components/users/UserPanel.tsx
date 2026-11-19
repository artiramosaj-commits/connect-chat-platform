import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { userApi } from '../../lib/api'
import { HiMicrophone, HiVolumeUp, HiCog, HiLogout } from 'react-icons/hi'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = [
  { key: 'ONLINE', label: 'Online', color: 'bg-green-500' },
  { key: 'IDLE', label: 'Idle', color: 'bg-yellow-500' },
  { key: 'DO_NOT_DISTURB', label: 'Do Not Disturb', color: 'bg-red-500' },
  { key: 'OFFLINE', label: 'Invisible', color: 'bg-gray-500' },
] as const

type UserStatus = typeof STATUS_OPTIONS[number]['key']

export default function UserPanel() {
  const navigate = useNavigate()
  const { user, setUser, logout } = useAuthStore()
  const [showSettings, setShowSettings] = useState(false)
  const [showStatusMenu, setShowStatusMenu] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const statusRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) setShowStatusMenu(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  if (!user) return null

  const statusColors: Record<string, string> = {
    ONLINE: 'bg-green-500',
    IDLE: 'bg-yellow-500',
    DO_NOT_DISTURB: 'bg-red-500',
    OFFLINE: 'bg-gray-500',
  }

  const openSettings = () => {
    setDisplayName(user.displayName)
    setBio(user.bio || '')
    setShowSettings(true)
  }

  const handleSave = async () => {
    try {
      const { data } = await userApi.updateProfile({ displayName: displayName.trim(), bio: bio.trim() || undefined })
      setUser(data)
      setShowSettings(false)
      toast.success('Profile updated')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const handleStatusChange = async (status: UserStatus) => {
    setUser({ ...user, status: status as any })
    setShowStatusMenu(false)
    toast.success(`Status set to ${STATUS_OPTIONS.find(s => s.key === status)?.label}`)
  }

  return (
    <>
      <div className="user-panel" style={{ height: 64 }}>
        <div className="user-panel-avatar" ref={statusRef}>
          <button className="relative" onClick={() => setShowStatusMenu(!showStatusMenu)}>
            <img
              src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.username}&background=3b82f6&color=fff`}
              alt={user.username}
              className="group-hover:ring-2 transition-all" style={{ width: 28, height: 28, borderRadius: 'var(--radius-md)' }}
            />
            <span className={`status-dot ${statusColors[user.status]}`} />
          </button>
          {showStatusMenu && (
            <div className="status-menu">
              {STATUS_OPTIONS.map((opt) => (
                <button key={opt.key} onClick={() => handleStatusChange(opt.key)}
                  className={`status-menu-item ${user.status === opt.key ? 'active' : ''}`}>
                  <span className={`w-3 h-3 rounded-full ${opt.color}`} />
                  <span>{opt.label}</span>
                  {user.status === opt.key && <span className="status-check">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="user-panel-info">
          <p className="user-panel-name">{user.displayName}</p>
          <p className="user-panel-username">@{user.username}</p>
        </div>
        <div className="user-panel-actions">
          <button className="btn-icon" title="Mute"><HiMicrophone size={18} /></button>
          <button className="btn-icon" title="Deafen"><HiVolumeUp size={18} /></button>
          <button className="btn-icon" title="User Settings" onClick={openSettings}><HiCog size={18} /></button>
        </div>
      </div>

      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="modal w-96" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">User Settings</h2>

            <div className="space-y-4">
              <div className="form-group">
                <label>Username</label>
                <input className="input-field" style={{ color: 'var(--text-secondary)' }} value={user.username} disabled />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input className="input-field" style={{ color: 'var(--text-secondary)' }} value={user.email} disabled />
              </div>
              <div className="form-group">
                <label>Display Name</label>
                <input className="input-field" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your display name" />
              </div>
              <div className="form-group">
                <label>Bio</label>
                <textarea className="input-field resize-none" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell us about yourself" rows={3} />
              </div>
            </div>

            <div className="flex gap-2 justify-between mt-6 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
              <button onClick={handleLogout} className="btn btn-danger flex items-center gap-1"><HiLogout size={16} /> Log Out</button>
              <div className="flex gap-2">
                <button className="btn btn-ghost" onClick={() => setShowSettings(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSave}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
