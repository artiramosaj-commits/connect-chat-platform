import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useChatStore } from '../store/chatStore'
import { friendApi, dmApi } from '../lib/api'
import type { Friend } from '../types'
import MessageItem from '../components/chat/MessageItem'
import { HiMail, HiChat, HiPaperAirplane } from 'react-icons/hi'

export default function DMPage() {
  const { userId } = useParams()
  const {
    fetchConversations, currentConversation,
    setCurrentConversation, messages, fetchDirectMessages,
    sendDirectMessage,
  } = useChatStore()
  const [friends, setFriends] = useState<Friend[]>([])
  const [messageInput, setMessageInput] = useState('')
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)

  useEffect(() => { fetchConversations(); loadFriends() }, [])

  useEffect(() => {
    if (userId && userId !== selectedUserId) {
      handleSelectUser(userId)
    }
  }, [userId])

  const loadFriends = async () => {
    try { const { data } = await friendApi.getFriends(); setFriends(data) } catch {}
  }

  const handleSelectUser = async (targetUserId: string) => {
    setSelectedUserId(targetUserId)
    try {
      const { data: conv } = await dmApi.getOrCreate(targetUserId)
      setCurrentConversation(conv)
      fetchDirectMessages(conv.id)
    } catch {}
  }

  const handleSend = async () => {
    if (!messageInput.trim() || !currentConversation) return
    try { await sendDirectMessage(currentConversation.id, messageInput.trim()); setMessageInput('') } catch {}
  }

  const onlineFriends = friends.filter(f => f.status === 'ONLINE')
  const offlineFriends = friends.filter(f => f.status !== 'ONLINE')

  return (
    <div className="flex-1 flex" style={{ background: 'var(--bg-primary)' }}>
      <div className="dm-sidebar">
        <div className="friends-header">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <HiMail className="text-white" size={14} />
          </div>
          <span className="font-semibold text-sm">Direct Messages</span>
        </div>
        <div className="dm-list">
          {onlineFriends.length > 0 && (
            <>
              <div className="sidebar-label px-3 mb-1">
                <span>Online — {onlineFriends.length}</span>
              </div>
              {onlineFriends.map((friend) => (
                <button
                  key={friend.userId}
                  onClick={() => handleSelectUser(friend.userId)}
                  className={`dm-item ${selectedUserId === friend.userId ? 'active' : ''}`}
                >
                  <div className="relative flex-shrink-0">
                    <img src={friend.avatarUrl || `https://ui-avatars.com/api/?name=${friend.username}&background=7c3aed&color=fff`} className="dm-avatar" />
                    <span className="status-dot online" />
                  </div>
                  <span className="dm-name">{friend.displayName}</span>
                </button>
              ))}
            </>
          )}

          {offlineFriends.length > 0 && (
            <>
              <div className="sidebar-label px-3 mt-4 mb-1">
                <span>All — {friends.length}</span>
              </div>
              {offlineFriends.map((friend) => (
                <button
                  key={friend.userId}
                  onClick={() => handleSelectUser(friend.userId)}
                  className={`dm-item ${selectedUserId === friend.userId ? 'active' : ''}`}
                >
                  <div className="relative flex-shrink-0">
                    <img src={friend.avatarUrl || `https://ui-avatars.com/api/?name=${friend.username}&background=7c3aed&color=fff`} className="dm-avatar offline" />
                  </div>
                  <span className="dm-name offline">{friend.displayName}</span>
                </button>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        {currentConversation ? (
          <>
            <div className="friends-header">
              <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
                <HiChat className="text-white" size={14} />
              </div>
              <span className="font-semibold text-sm">{currentConversation.otherDisplayName}</span>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
              {messages.map((msg) => (
                <MessageItem key={msg.id} message={msg} />
              ))}
            </div>

            <div className="message-input-area">
              <div className="input-wrapper">
                <input
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                  placeholder={`Message @${currentConversation.otherUsername}`}
                  className="flex-1 bg-transparent focus:outline-none text-sm"
                  style={{ color: 'var(--text-primary)' }}
                />
                <button
                  onClick={handleSend}
                  disabled={!messageInput.trim()}
                  className="btn-send"
                >
                  <HiPaperAirplane size={16} className="rotate-90" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'var(--accent)', boxShadow: '0 4px 14px rgba(37,99,235,0.2)' }}>
                <HiMail size={28} className="text-white" />
              </div>
              <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>Select a friend to message</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Choose someone from the sidebar</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
