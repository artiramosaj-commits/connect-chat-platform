import { useState, useRef, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useChatStore } from '../../store/chatStore'
import { fileApi } from '../../lib/api'
import { useWebSocket } from '../../lib/useWebSocket'
import { HiPlus, HiEmojiHappy, HiCode, HiLink } from 'react-icons/hi'
import toast from 'react-hot-toast'

const EMOJI_LIST = ['👍', '❤️', '😂', '🎉', '😮', '😢', '🙏', '🔥', '✨', '💀', '👀', '💯']

interface Props {
  replyTo?: { id: string; username: string; content: string } | null
  onClearReply?: () => void
}

function wrapSelection(textarea: HTMLTextAreaElement, before: string, after: string) {
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const text = textarea.value
  const selected = text.substring(start, end)
  const replacement = selected ? `${before}${selected}${after}` : before
  textarea.value = text.substring(0, start) + replacement + text.substring(end)
  textarea.selectionStart = textarea.selectionEnd = start + replacement.length
  textarea.focus()
  textarea.dispatchEvent(new Event('input', { bubbles: true }))
}

function prependLine(textarea: HTMLTextAreaElement, prefix: string) {
  const start = textarea.selectionStart
  const text = textarea.value
  const lineStart = text.lastIndexOf('\n', start - 1) + 1
  textarea.value = text.substring(0, lineStart) + prefix + text.substring(lineStart)
  textarea.selectionStart = textarea.selectionEnd = start + prefix.length
  textarea.focus()
  textarea.dispatchEvent(new Event('input', { bubbles: true }))
}

export default function MessageInput({ replyTo, onClearReply }: Props) {
  const { channelId } = useParams()
  const [content, setContent] = useState('')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showFormatBar, setShowFormatBar] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const emojiRef = useRef<HTMLDivElement>(null)
  const formatRef = useRef<HTMLDivElement>(null)
  const { sendMessage, currentChannel } = useChatStore()
  const { sendTyping, sendStopTyping } = useWebSocket()
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px'
    }
  }, [content])

  useEffect(() => {
    if (!channelId) return
    if (content.trim()) {
      sendTyping(channelId)
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
      typingTimerRef.current = setTimeout(() => sendStopTyping(channelId), 2000)
    }
    return () => { if (typingTimerRef.current) clearTimeout(typingTimerRef.current) }
  }, [content, channelId])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) setShowEmojiPicker(false)
      if (formatRef.current && !formatRef.current.contains(e.target as Node)) setShowFormatBar(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleSubmit = async () => {
    if (!content.trim() || !channelId) return
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
    sendStopTyping(channelId)
    try {
      await sendMessage(channelId, content.trim(), replyTo?.id)
      setContent('')
      onClearReply?.()
    } catch { /* handled by store */ }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit() }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0 || !channelId) return
    setUploading(true)
    try {
      const uploaded = await fileApi.upload(channelId, Array.from(files))
      setContent((prev) => prev + ` ${(uploaded.data as any[])?.[0]?.fileUrl || ''}`)
      toast.success('File uploaded!')
    } catch { toast.error('Failed to upload file') }
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const insertFormat = (type: string) => {
    const ta = textareaRef.current
    if (!ta) return
    switch (type) {
      case 'bold': wrapSelection(ta, '**', '**'); break
      case 'italic': wrapSelection(ta, '*', '*'); break
      case 'strike': wrapSelection(ta, '~~', '~~'); break
      case 'code': wrapSelection(ta, '`', '`'); break
      case 'link': {
        const start = ta.selectionStart; const end = ta.selectionEnd
        const selected = ta.value.substring(start, end)
        const replacement = selected ? `[${selected}](url)` : '[text](url)'
        ta.value = ta.value.substring(0, start) + replacement + ta.value.substring(end)
        ta.selectionStart = ta.selectionEnd = start + replacement.length
        ta.focus(); ta.dispatchEvent(new Event('input', { bubbles: true }))
        break
      }
      case 'blockquote': prependLine(ta, '> '); break
    }
  }

  const formatButtons = [
    { key: 'bold', icon: <span className="font-bold text-base leading-none">B</span>, title: 'Bold (Ctrl+B)' },
    { key: 'italic', icon: <span className="italic font-serif text-base leading-none">I</span>, title: 'Italic (Ctrl+I)' },
    { key: 'strike', icon: <span className="line-through text-base leading-none">S</span>, title: 'Strikethrough' },
    { key: 'code', icon: <HiCode size={16} />, title: 'Code' },
    { key: 'link', icon: <HiLink size={15} />, title: 'Link' },
    { key: 'blockquote', icon: <span className="text-base leading-none font-serif">❝</span>, title: 'Blockquote' },
  ]

  return (
    <div className="message-input-area">
      {/* Reply indicator */}
      {replyTo && (
        <div className="reply-preview">
          <div className="reply-preview-bar" />
          <div className="flex-1 min-w-0">
            <span className="reply-preview-name">Replying to @{replyTo.username}</span>
            <p className="reply-preview-content">{replyTo.content}</p>
          </div>
          <button onClick={onClearReply} className="reply-preview-close">✕</button>
        </div>
      )}

      <div className={replyTo ? '' : ''}>
        {/* Format toolbar */}
        {showFormatBar && (
          <div ref={formatRef} className="format-bar">
            {formatButtons.map((btn) => (
              <button key={btn.key} title={btn.title}
                onClick={() => insertFormat(btn.key)}
                className="format-btn">
                {btn.icon}
              </button>
            ))}
            <div className="flex-1" />
            <button onClick={() => setShowFormatBar(false)}
              className="format-btn" style={{ fontSize: 10 }}>✕</button>
          </div>
        )}

        <div className="input-wrapper">
          <div className="relative">
            <button className="btn-icon" style={{ width: 36, height: 36 }}
              onClick={() => fileInputRef.current?.click()} disabled={uploading || !channelId} title="Upload file">
              {uploading ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" style={{ color: 'var(--accent)' }}>
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : <HiPlus size={20} />}
            </button>
            <input ref={fileInputRef} type="file" multiple onChange={handleFileUpload} className="hidden" />
          </div>
          <textarea ref={textareaRef} value={content} onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={channelId ? `Message #${currentChannel?.name || 'channel'}` : 'Select a channel to start chatting'}
            disabled={!channelId} rows={1} />
          <div className="flex items-center gap-0.5">
            <button className="btn-icon" style={{ width: 32, height: 32 }}
              onClick={() => setShowFormatBar(!showFormatBar)} title="Formatting">
              <span className="text-xs font-bold leading-none">T</span>
            </button>
            <div className="relative" ref={emojiRef}>
              <button className="btn-icon" style={{ width: 32, height: 32 }}
                onClick={() => setShowEmojiPicker(!showEmojiPicker)} title="Add emoji">
                <HiEmojiHappy size={20} />
              </button>
              {showEmojiPicker && (
                <div className="emoji-picker">
                  <div className="emoji-grid">
                    {EMOJI_LIST.map((emoji) => (
                      <button key={emoji} onClick={() => { setContent((prev) => prev + emoji); setShowEmojiPicker(false); textareaRef.current?.focus() }}
                        className="emoji-btn">{emoji}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
