import { useState, useRef, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import type { Message } from '../../types'
import { useAuthStore } from '../../store/authStore'
import { useChatStore } from '../../store/chatStore'
import { formatDistanceToNow } from 'date-fns'
import { HiPencil, HiTrash, HiReply, HiEmojiHappy, HiPhone } from 'react-icons/hi'
import toast from 'react-hot-toast'
import ImageLightbox from '../common/ImageLightbox'
import UserProfileCard from '../common/UserProfileCard'
import MessageContent from './MessageContent'

const EMOJI_LIST = ['👍', '❤️', '😂', '🎉', '😮', '😢', '🙏', '🔥']

interface Props {
  message: Message
  onReply?: (id: string, username: string, content: string) => void
  isCompact?: boolean
}

export default function MessageItem({ message, onReply, isCompact }: Props) {
  const { user } = useAuthStore()
  const { editMessage, deleteMessage, addReaction } = useChatStore()
  const { channelId } = useParams()
  const [showActions, setShowActions] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(message.content)
  const [showReactions, setShowReactions] = useState(false)
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null)
  const [profileUser, setProfileUser] = useState<{
    username: string; displayName: string; avatarUrl: string | null;
    bio: string | null; createdAt: string; status: string;
  } | null>(null)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
  const editRef = useRef<HTMLTextAreaElement>(null)
  const isOwn = user?.id === message.senderId

  useEffect(() => {
    if (isEditing && editRef.current) {
      editRef.current.focus()
      editRef.current.setSelectionRange(editContent.length, editContent.length)
    }
  }, [isEditing])

  useEffect(() => { setEditContent(message.content) }, [message.content])
  useEffect(() => { setIsEditing(false) }, [message.id])

  if (message.isDeleted) return null

  const handleEdit = async () => {
    if (!editContent.trim() || !channelId) return
    try { await editMessage(channelId, message.id, editContent.trim()); setIsEditing(false) }
    catch { toast.error('Failed to edit message') }
  }

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleEdit() }
    if (e.key === 'Escape') { setIsEditing(false); setEditContent(message.content) }
  }

  const handleDelete = async () => {
    if (!channelId) return
    if (!confirm('Delete this message?')) return
    try { await deleteMessage(channelId, message.id) }
    catch { toast.error('Failed to delete message') }
  }

  const handleReaction = async (emoji: string) => {
    if (!channelId) return
    try { await addReaction(channelId, message.id, emoji); setShowReactions(false) }
    catch { toast.error('Failed to add reaction') }
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY })
  }

  return (<>
    <div
      className={`message ${isCompact ? 'compact' : ''}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setContextMenu(null) }}
      onContextMenu={handleContextMenu}
    >
      {isCompact ? (
        <div className="w-9 flex justify-end pr-3 pt-0.5 flex-shrink-0">
          <span className="message-compact-time">
            {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true }).replace('about ', '').replace('less than ', '')}
          </span>
        </div>
      ) : (
        <button onClick={() => setProfileUser({
          username: message.senderUsername, displayName: message.senderDisplayName,
          avatarUrl: message.senderAvatarUrl, bio: null, createdAt: message.createdAt, status: 'ONLINE',
        })} className="flex-shrink-0 mt-0.5">
          <img
            src={message.senderAvatarUrl || `https://ui-avatars.com/api/?name=${message.senderUsername}&background=3b82f6&color=fff`}
            alt={message.senderUsername}
            className="message-avatar"
          />
        </button>
      )}

      <div className="message-body">
        {!isCompact && (<>
          <div className="message-header">
            <button
              className="message-author"
              onClick={() => setProfileUser({
                username: message.senderUsername, displayName: message.senderDisplayName,
                avatarUrl: message.senderAvatarUrl, bio: null, createdAt: message.createdAt, status: 'ONLINE',
              })}
            >
              {message.senderDisplayName}
            </button>
            <button
              className="topbar-btn"
              style={{ width: 24, height: 24, padding: 0 }}
              title="Call"
              onClick={(e) => {
                e.stopPropagation()
                const event = new CustomEvent('start-call', { detail: { userId: message.senderId, username: message.senderDisplayName } })
                window.dispatchEvent(event)
              }}
            >
              <HiPhone size={13} />
            </button>
            <span className="message-time">
              {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
            </span>
            {message.isEdited && <span className="message-edited">edited</span>}
            {message.isPinned && <span className="message-pinned">Pinned</span>}
          </div>
          {message.replyToId && (
            <div className="reply-indicator">
              Replying to a message
            </div>
          )}
        </>)}

        {isEditing ? (
          <div className="mt-1">
            <textarea ref={editRef} value={editContent} onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={handleEditKeyDown}
              className="input-field resize-none"
              rows={2} />
            <div className="flex gap-2 mt-1.5 text-xs">
              <span style={{ color: 'var(--text-tertiary)' }}>Esc to cancel · Enter to save</span>
              <button className="hover:underline" style={{ color: 'var(--accent)' }} onClick={handleEdit}>Save</button>
              <button className="hover:underline" style={{ color: 'var(--text-secondary)' }} onClick={() => { setIsEditing(false); setEditContent(message.content) }}>Cancel</button>
            </div>
          </div>
        ) : (
          <MessageContent content={message.content} />
        )}

        {/* Attachments */}
        {message.attachments.length > 0 && (
          <div className="attachments-grid">
            {message.attachments.map((att) => (
              att.isImage ? (
                <img key={att.id} src={att.fileUrl} alt={att.fileName}
                  className="attachment-img" style={{ boxShadow: '0 0 0 1px var(--border-color)' }}
                  onClick={() => setLightboxSrc(att.fileUrl)} />
              ) : (
                <div key={att.id} className="attachment-file">
                  <span style={{ color: 'var(--accent)' }}>{att.fileName}</span>
                </div>
              )
            ))}
          </div>
        )}

        {/* Reactions */}
        <div className="reactions">
          {message.reactions.map((reaction) => (
            <span key={reaction.id}
              className="reaction"
              onClick={() => handleReaction(reaction.emoji)}>
              {reaction.emoji}
            </span>
          ))}
          {showReactions && (
            <div className="reaction-picker">
              {EMOJI_LIST.map((emoji) => (
                <button key={emoji} onClick={() => handleReaction(emoji)}
                  className="hover:scale-125 transition-transform text-sm">{emoji}</button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hover actions */}
      {showActions && (
        <div className="message-actions">
          <button className="message-action-btn" title="Reply"
            onClick={() => onReply?.(message.id, message.senderUsername, message.content)}>
            <HiReply size={15} />
          </button>
          <button className="message-action-btn" title="Add Reaction"
            onClick={() => setShowReactions(!showReactions)}>
            <HiEmojiHappy size={15} />
          </button>
          {isOwn && (<>
            <div className="w-px" style={{ background: 'var(--border-color)' }} />
            <button className="message-action-btn" title="Edit"
              onClick={() => { setIsEditing(true); setEditContent(message.content) }}>
              <HiPencil size={15} />
            </button>
            <button className="message-action-btn danger" title="Delete" onClick={handleDelete}>
              <HiTrash size={15} />
            </button>
          </>)}
        </div>
      )}
    </div>

    {lightboxSrc && <ImageLightbox src={lightboxSrc} alt="Image" onClose={() => setLightboxSrc(null)} />}
    {profileUser && <UserProfileCard {...profileUser} onClose={() => setProfileUser(null)} />}

    {contextMenu && (<>
      <div className="context-menu-overlay" onClick={() => setContextMenu(null)} />
      <div className="context-menu"
        style={{ left: contextMenu.x, top: contextMenu.y }}>
        <button className="context-menu-item"
          onClick={() => { navigator.clipboard.writeText(message.content); toast.success('Copied'); setContextMenu(null) }}>
          Copy Text
        </button>
        <button className="context-menu-item"
          onClick={() => { onReply?.(message.id, message.senderUsername, message.content); setContextMenu(null) }}>
          <HiReply size={14} /> Reply
        </button>
        {isOwn && (<>
          <div className="context-menu-divider" />
          <button className="context-menu-item danger"
            onClick={() => { handleDelete(); setContextMenu(null) }}>
            <HiTrash size={14} /> Delete
          </button>
        </>)}
      </div>
    </>)}
  </>)
}
