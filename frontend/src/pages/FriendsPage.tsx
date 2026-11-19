import { useEffect, useState } from 'react'
import { friendApi } from '../lib/api'
import type { Friend } from '../types'
import toast from 'react-hot-toast'
import { HiUserAdd, HiUserGroup } from 'react-icons/hi'

export default function FriendsPage() {
  const [friends, setFriends] = useState<Friend[]>([])
  const [pendingRequests, setPendingRequests] = useState<Friend[]>([])
  const [showAddFriend, setShowAddFriend] = useState(false)
  const [friendInput, setFriendInput] = useState('')
  const [activeTab, setActiveTab] = useState<'online' | 'all' | 'pending'>('online')

  useEffect(() => { loadFriends(); loadPending() }, [])

  const loadFriends = async () => { try { const { data } = await friendApi.getFriends(); setFriends(data) } catch {} }
  const loadPending = async () => { try { const { data } = await friendApi.getPendingRequests(); setPendingRequests(data) } catch {} }

  const handleSendRequest = async () => {
    try { await friendApi.sendRequest(friendInput); setShowAddFriend(false); setFriendInput(''); toast.success('Friend request sent!') }
    catch (err: any) { toast.error(err.response?.data?.message || 'Failed to send request') }
  }

  const handleAccept = async (id: string) => { try { await friendApi.accept(id); loadFriends(); loadPending(); toast.success('Friend request accepted!') } catch { toast.error('Failed to accept') } }
  const handleReject = async (id: string) => { try { await friendApi.reject(id); loadPending() } catch { toast.error('Failed to reject') } }
  const handleRemove = async (id: string) => { try { await friendApi.remove(id); loadFriends(); toast.success('Friend removed') } catch { toast.error('Failed to remove') } }

  const filteredFriends = activeTab === 'online' ? friends.filter(f => f.status === 'ONLINE') : activeTab === 'pending' ? [] : friends

  return (
    <div className="layout-main">
      <div className="friends-header">
        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
          <HiUserGroup className="text-white" size={14} />
        </div>
        <span className="font-semibold text-sm">Friends</span>
        <div className="friends-tabs">
          {['online', 'all', 'pending'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab as typeof activeTab)}
              className={`friends-tab ${activeTab === tab ? 'active' : ''}`}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {tab === 'pending' && pendingRequests.length > 0 && (
                <span className="friends-count-badge">{pendingRequests.length}</span>
              )}
            </button>
          ))}
        </div>
        <button onClick={() => setShowAddFriend(true)} className="friends-add-btn btn btn-primary btn-sm">
          <HiUserAdd size={14} /> Add Friend
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'pending' && pendingRequests.length > 0 && (
          <div className="mb-6">
            <h3 className="sidebar-label" style={{ marginBottom: 12 }}>Pending Requests</h3>
            <div className="space-y-2">
              {pendingRequests.map((req) => (
                <div key={req.id} className="card-stats flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={req.avatarUrl || `https://ui-avatars.com/api/?name=${req.username}&background=7c3aed&color=fff`} className="w-10 h-10 rounded-xl" />
                    <div>
                      <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{req.displayName}</p>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{req.username}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn btn-primary btn-sm" onClick={() => handleAccept(req.id)}>Accept</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleReject(req.id)}>Reject</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <h3 className="sidebar-label" style={{ marginBottom: 12 }}>
          {activeTab === 'online' ? 'Online' : 'All'} Friends — {filteredFriends.length}
        </h3>

        {filteredFriends.length === 0 ? (
          <div className="text-center py-16">
            <HiUserGroup size={48} className="mx-auto mb-4" style={{ color: 'var(--text-tertiary)' }} />
            <p className="text-lg" style={{ color: 'var(--text-primary)' }}>No friends here yet</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Add friends to start chatting!</p>
          </div>
        ) : (
          <div className="friends-list">
            {filteredFriends.map((friend) => (
              <div key={friend.id} className="friend-item">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img src={friend.avatarUrl || `https://ui-avatars.com/api/?name=${friend.username}&background=7c3aed&color=fff`} className="w-10 h-10 rounded-xl" />
                    <span className={`status-dot ${friend.status === 'ONLINE' ? 'online' : 'offline'}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{friend.displayName}</p>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{friend.status === 'ONLINE' ? 'Online' : 'Offline'}</p>
                  </div>
                </div>
                <button className="friend-remove" onClick={() => handleRemove(friend.id)}>Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAddFriend && (
        <div className="modal-overlay" onClick={() => setShowAddFriend(false)}>
          <div className="modal w-96" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Add Friend</h2>
            <p className="auth-subtitle" style={{ marginBottom: 16, marginTop: -8 }}>Enter a username or email</p>
            <input className="input-field mb-4" placeholder="username@example.com" value={friendInput} onChange={(e) => setFriendInput(e.target.value)} autoFocus />
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setShowAddFriend(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSendRequest} disabled={!friendInput.trim()}>Send Request</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
