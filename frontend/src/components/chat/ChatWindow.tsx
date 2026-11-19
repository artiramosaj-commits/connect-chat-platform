import { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { useChatStore } from '../../store/chatStore'
import MessageItem from './MessageItem'
import MessageInput from './MessageInput'
import MessageContent from './MessageContent'
import { HiMenu, HiHashtag, HiSearch, HiBookmark, HiCog, HiUpload } from 'react-icons/hi'
import { messageApi, channelApi, fileApi } from '../../lib/api'
import { format, isToday, isYesterday, isSameDay } from 'date-fns'
import toast from 'react-hot-toast'
import { List, useListRef } from 'react-window'

function ListWrapper(props: any) {
  return <List {...props} />
}

export default function ChatWindow() {
  const { channelId, serverId } = useParams()
  const { messages, fetchMessages, isLoading, hasMore, loadMore, currentChannel, typingUsers,
    sendMessage } = useChatStore()
  const containerRef = useRef<HTMLDivElement>(null)
  const listRef = useListRef()
  const [isAtBottom, setIsAtBottom] = useState(true)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [showPinned, setShowPinned] = useState(false)
  const [pinnedMessages, setPinnedMessages] = useState<any[]>([])
  const [searching, setSearching] = useState(false)
  const [replyTo, setReplyTo] = useState<{ id: string; username: string; content: string } | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showChannelSettings, setShowChannelSettings] = useState(false)
  const [channelName, setChannelName] = useState('')
  const [channelTopic, setChannelTopic] = useState('')

  useEffect(() => {
    if (channelId && currentChannel?.id === channelId) {
      fetchMessages(channelId)
      setShowSearch(false)
      setSearchQuery('')
      setSearchResults([])
    }
  }, [channelId, currentChannel?.id])

  useEffect(() => {
    if (currentChannel) {
      setChannelName(currentChannel.name)
      setChannelTopic(currentChannel.topic || '')
    }
  }, [currentChannel])

  const handleSearch = async () => {
    if (!searchQuery.trim() || !channelId) return
    setSearching(true)
    try {
      const { data } = await messageApi.search(channelId, searchQuery)
      setSearchResults(data.content)
    } catch { toast.error('Search failed') }
    setSearching(false)
  }

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch()
    if (e.key === 'Escape') { setShowSearch(false); setSearchQuery('') }
  }

  const loadPinned = async () => {
    if (!channelId) return
    try {
      const { data } = await messageApi.getPinned(channelId)
      setPinnedMessages(data)
      setShowPinned(true)
    } catch { toast.error('Failed to load pinned messages') }
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const files = e.dataTransfer.files
    if (!files.length || !channelId) return
    setUploading(true)
    try {
      const uploaded = await fileApi.upload(channelId, Array.from(files))
      const urls = (uploaded.data as any[])?.map((f: any) => f.fileUrl).filter(Boolean) || []
      if (urls.length > 0) {
        await sendMessage(channelId, urls.join(' '))
      }
      toast.success('Files uploaded!')
    } catch { toast.error('Failed to upload files') }
    setUploading(false)
  }

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragOver(true) }
  const handleDragLeave = (e: React.DragEvent) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return
    setDragOver(false)
  }

  const handleSaveChannel = async () => {
    if (!channelName.trim() || !serverId || !channelId) return
    try {
      await channelApi.update(serverId, channelId, { name: channelName.trim(), topic: channelTopic.trim() || undefined })
      setShowChannelSettings(false)
      toast.success('Channel updated')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update channel')
    }
  }

  const typingText = (() => {
    if (!channelId || !typingUsers[channelId]) return null
    const users = typingUsers[channelId]
    if (users.length === 0) return null
    const names = users.map((u) => u.split(':')[1])
    if (names.length === 1) return `${names[0]} is typing...`
    if (names.length <= 3) return `${names.join(', ')} are typing...`
    return `${names.length} people are typing...`
  })()

  const flatItems = useMemo(() => {
    const items: Array<{ type: 'date'; date: Date; label: string } | { type: 'group'; messages: typeof messages; isCompact: boolean }> = []
    const messageGroups: { type: 'group'; messages: typeof messages; isCompact: boolean }[] = []

    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i]
      const msgDate = new Date(msg.createdAt)
      const prevMsgDate = i > 0 ? new Date(messages[i - 1].createdAt) : null

      if (!prevMsgDate || !isSameDay(msgDate, prevMsgDate)) {
        let label: string
        if (isToday(msgDate)) label = 'Today'
        else if (isYesterday(msgDate)) label = 'Yesterday'
        else label = format(msgDate, 'MMMM d, yyyy')
        items.push({ type: 'date', date: msgDate, label })
      }

      const prevMsg = messages[i - 1]
      const isCompact = prevMsg &&
        prevMsg.senderId === msg.senderId &&
        new Date(msg.createdAt).getTime() - new Date(prevMsg.createdAt).getTime() < 5 * 60 * 1000 &&
        !prevMsg.isDeleted

      const lastGroup = messageGroups[messageGroups.length - 1]
      if (lastGroup && lastGroup.isCompact && isCompact) {
        lastGroup.messages.push(msg)
      } else {
        messageGroups.push({ type: 'group', messages: [msg], isCompact: !!isCompact })
      }
    }

    const result: any[] = []
    let msgIdx = 0
    for (const dateItem of items) {
      result.push(dateItem)
      while (msgIdx < messageGroups.length) {
        result.push(messageGroups[msgIdx])
        msgIdx++
        if (msgIdx < messageGroups.length) {
          const nextGroupDate = new Date(messageGroups[msgIdx].messages[0].createdAt)
          if (items.some(g => g.type === 'date' && isSameDay(g.date, nextGroupDate))) break
        }
      }
    }
    while (msgIdx < messageGroups.length) { result.push(messageGroups[msgIdx]); msgIdx++ }
    return result
  }, [messages])

  const sizeMap = useMemo(() => {
    const map = new Map<number, number>()
    flatItems.forEach((item, i) => {
      if (item.type === 'date') {
        map.set(i, 36)
      } else {
        let h = 72
        for (let j = 1; j < item.messages.length; j++) h += 40
        map.set(i, h)
      }
    })
    return map
  }, [flatItems])

  const getItemSize = useCallback((index: number) => sizeMap.get(index) ?? 80, [sizeMap])

  useEffect(() => {
    if (messages.length > 0 && listRef.current) {
      if (isAtBottom) {
        listRef.current.scrollToRow({ index: flatItems.length - 1, align: 'end' })
      }
    }
  }, [messages, isAtBottom, flatItems.length])

  const handleRowsRendered = useCallback((visibleRows: { startIndex: number; stopIndex: number }) => {
    setIsAtBottom(visibleRows.stopIndex >= flatItems.length - 1)
    if (visibleRows.startIndex <= 5 && hasMore && !isLoading && channelId) {
      loadMore(channelId)
    }
  }, [hasMore, isLoading, channelId, loadMore, flatItems.length])

  const Row = useCallback(({ index, style }: { index: number; style: React.CSSProperties }) => {
    const item = flatItems[index]
    if (!item) return null
    if (item.type === 'date') {
      return (
        <div style={style}>
          <div className="date-divider">
            <div className="date-divider-line" />
            <span className="date-divider-text">{item.label}</span>
            <div className="date-divider-line" />
          </div>
        </div>
      )
    }
    return (
      <div style={style}>
        <div className="max-w-4xl mx-auto space-y-0.5">
          {item.messages.map((msg: any, msgIdx: number) => (
            <MessageItem key={msg.id} message={msg}
              isCompact={item.isCompact && msgIdx > 0}
              onReply={(id, username, content) => setReplyTo({ id, username, content })} />
          ))}
        </div>
      </div>
    )
  }, [flatItems])

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <div className="chat-header">
        <HiMenu className="text-secondary lg:hidden" />
        <HiHashtag style={{ color: 'var(--accent)' }} className="flex-shrink-0" size={18} />
        <div className="min-w-0">
          <div className="chat-header-name">{currentChannel?.name || 'Channel'}</div>
          {currentChannel?.topic && (
            <div className="chat-header-topic" style={{ marginTop: -1 }}>{currentChannel.topic}</div>
          )}
        </div>
        <div className="chat-header-actions">
          <button onClick={() => { if (serverId && channelId) { setChannelName(currentChannel?.name || ''); setChannelTopic(currentChannel?.topic || ''); setShowChannelSettings(true) } }}
            className="chat-header-btn" title="Channel settings">
            <HiCog size={18} />
          </button>
          <button onClick={loadPinned} className="chat-header-btn" title="Pinned messages">
            <HiBookmark size={18} />
          </button>
          <button onClick={() => { setShowSearch(!showSearch); if (!showSearch) setSearchResults([]) }} className="chat-header-btn" title="Search messages">
            <HiSearch size={18} />
          </button>
        </div>
      </div>

      {/* Search bar */}
      {showSearch && (
        <div className="search-bar">
          <div className="flex gap-2">
            <input className="search-bar-input" placeholder="Search messages..." value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={handleSearchKeyDown} autoFocus />
            <button className="btn btn-primary" onClick={handleSearch} disabled={searching}>{searching ? '...' : 'Search'}</button>
            <button className="btn btn-ghost" onClick={() => { setShowSearch(false); setSearchQuery(''); setSearchResults([]) }}>Close</button>
          </div>
          {searchResults.length > 0 && (
            <div className="mt-2 max-h-48 overflow-y-auto space-y-1">
              {searchResults.map((msg: any) => (
                <div key={msg.id} className="search-result-item">
                  <span style={{ color: 'var(--text-secondary)' }} className="text-xs">{msg.senderUsername}: </span>
                  <MessageContent content={msg.content} />
                </div>
              ))}
            </div>
          )}
          {searchResults.length === 0 && searchQuery && !searching && (
            <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>No results found</p>
          )}
        </div>
      )}

      {/* Pinned messages bar */}
      {showPinned && (
        <div className="pinned-bar">
          <div className="pinned-bar-header">
            <span className="pinned-bar-label">Pinned ({pinnedMessages.length})</span>
            <button className="pinned-bar-close" onClick={() => setShowPinned(false)}>Close</button>
          </div>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {pinnedMessages.map((msg: any) => (
              <div key={msg.id} className="pinned-item">
                <span className="pinned-item-author">{msg.senderUsername}</span>
                <MessageContent content={msg.content} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Messages area with drag-drop overlay */}
      <div ref={containerRef}
        onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
        className="chat-messages">

        {/* Drag overlay */}
        {dragOver && (
          <div className="drag-overlay">
            <div className="text-center">
              <HiUpload size={48} className="mx-auto" style={{ color: 'var(--accent)' }} />
              <p className="text-lg font-semibold" style={{ color: 'var(--color-neutral-900)' }}>Drop files to upload</p>
              <p className="text-sm mt-1" style={{ color: 'var(--color-neutral-500)' }}>Any file type supported</p>
            </div>
          </div>
        )}

        {isLoading && messages.length === 0 && (
          <div className="chat-empty">
            <div className="chat-empty-inner">
              <div className="loading-dots">
                <span className="loading-dot" />
                <span className="loading-dot" />
                <span className="loading-dot" />
              </div>
              <p className="loading-text" style={{ marginTop: 12 }}>Loading messages...</p>
            </div>
          </div>
        )}

        {!isLoading && messages.length === 0 && (
          <div className="chat-empty">
            <div className="chat-empty-inner">
              <div className="chat-empty-icon">
                <HiHashtag style={{ color: 'var(--accent)' }} size={28} />
              </div>
              <p className="text-lg font-medium" style={{ color: 'var(--color-neutral-900)' }}>No messages yet</p>
              <p className="text-sm mt-1" style={{ color: 'var(--color-neutral-500)' }}>Be the first to send a message!</p>
            </div>
          </div>
        )}

        {messages.length > 0 && (
          <ListWrapper
            listRef={listRef}
            rowCount={flatItems.length}
            rowHeight={getItemSize}
            style={{ width: '100%', height: '100%' }}
            overscanCount={5}
            onRowsRendered={handleRowsRendered}
            rowComponent={Row}
            rowProps={{}}
          />
        )}
      </div>

      {/* Uploading indicator */}
      {uploading && (
        <div className="typing-indicator" style={{ fontStyle: 'normal' }}>
          <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" style={{ color: 'var(--accent)' }}>
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span style={{ color: 'var(--accent)' }}>Uploading files...</span>
        </div>
      )}

      {/* Typing indicator */}
      {typingText && (
        <div className="typing-indicator">
          <div className="typing-dots">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
          {typingText}
        </div>
      )}

      <MessageInput replyTo={replyTo} onClearReply={() => setReplyTo(null)} />

      {/* Channel Settings Modal */}
      {showChannelSettings && (
        <div className="modal-overlay" onClick={() => setShowChannelSettings(false)}>
          <div className="modal w-96" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Channel Settings</h2>

            <div className="space-y-4">
              <div className="form-group">
                <label>Channel Name</label>
                <input className="input-field" value={channelName}
                  onChange={(e) => setChannelName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} />
              </div>
              <div className="form-group">
                <label>Topic</label>
                <textarea className="input-field resize-none" value={channelTopic}
                  onChange={(e) => setChannelTopic(e.target.value)} rows={2}
                  placeholder="Describe what this channel is for..." />
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setShowChannelSettings(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveChannel} disabled={!channelName.trim()}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
