import { useState, useRef, useEffect } from 'react'
import { aiApi } from '../../lib/api'
import { HiSparkles, HiPaperAirplane, HiX } from 'react-icons/hi'

interface Message {
  role: 'user' | 'assistant'
  text: string
  mode?: 'gemini' | 'simulated' | 'unavailable'
}

interface Props {
  onClose: () => void
}

export default function GeminiPanel({ onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Hi! Connect uses local sample replies by default. Configure GEMINI_API_KEY on the backend to enable Gemini responses.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return
    const userMsg: Message = { role: 'user', text: input.trim() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const history = messages.slice(-20).map((m) => ({ role: m.role, text: m.text }))
      const { data } = await aiApi.chat(userMsg.text, history)
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply, mode: data.mode }])
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Sorry, I encountered an error. Please check that the backend is running.', mode: 'unavailable' }])
    }
    setLoading(false)
  }

  return (
    <div className="gemini-panel animate-slide-left">
      <div className="gemini-header">
        <div className="gemini-avatar" style={{ boxShadow: '0 4px 14px rgba(37,99,235,0.3)' }}>
          <HiSparkles className="text-white" size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <span className="font-semibold text-sm block">Connect AI Assistant</span>
          <span className="text-xs" style={{ color: 'var(--accent)' }}>Optional Gemini integration</span>
        </div>
        <button onClick={onClose} className="btn-icon">
          <HiX size={18} />
        </button>
      </div>

      <div className="gemini-messages space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold" style={{ background: 'var(--accent)', boxShadow: '0 4px 14px rgba(37,99,235,0.2)' }}>
              {msg.role === 'assistant' ? <HiSparkles size={14} className="text-white" /> : <span className="text-white">U</span>}
            </div>
            <div className="max-w-[80%] rounded-xl px-3 py-2 text-sm" style={{
              background: msg.role === 'user' ? 'var(--accent-light)' : 'var(--bg-elevated)',
              border: msg.role === 'user' ? '1px solid var(--accent)' : '1px solid var(--border-color)',
              opacity: msg.role === 'user' ? 0.3 : undefined,
              borderColor: msg.role === 'user' ? 'rgba(var(--color-primary-rgb), 0.3)' : 'var(--border-color)'
            }}>
              <p className="whitespace-pre-wrap break-words leading-relaxed" style={{ color: 'var(--text-primary)' }}>{msg.text}</p>
              {msg.mode === 'simulated' && (
                <span className="mt-2 block text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Simulated demo reply · set GEMINI_API_KEY to use Gemini
                </span>
              )}
              {msg.mode === 'unavailable' && (
                <span className="mt-2 block text-xs" style={{ color: 'var(--text-secondary)' }}>
                  AI service unavailable
                </span>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'var(--accent)' }}>
              <HiSparkles size={14} className="text-white" />
            </div>
            <div className="rounded-xl px-3 py-2" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
              <div className="typing-dots">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="gemini-input-area">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
            placeholder="Ask Gemini..."
            className="input-field"
          />
          <button onClick={handleSend} disabled={!input.trim() || loading}
            className="btn-send">
            <HiPaperAirplane size={16} className="rotate-90" />
          </button>
        </div>
      </div>
    </div>
  )
}
