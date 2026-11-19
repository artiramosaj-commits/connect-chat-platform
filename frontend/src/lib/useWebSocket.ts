import { useEffect, useRef, useCallback } from 'react'
import { useChatStore } from '../store/chatStore'
import { useAuthStore } from '../store/authStore'

const WS_BASE = `ws://${window.location.hostname}:5173/ws`

function getToken() {
  return localStorage.getItem('accessToken') || ''
}

function createConnection(path: string, onMessage: (data: any) => void) {
  const token = getToken()
  if (!token) return null

  const url = `${WS_BASE}${path}?token=${token}`
  let ws: WebSocket | null = null
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let closed = false
  let pendingQueue: string[] = []

  function connect() {
    if (closed) return
    ws = new WebSocket(url)

    ws.onopen = () => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer)
        reconnectTimer = null
      }
      const queued = pendingQueue
      pendingQueue = []
      queued.forEach((payload) => {
        if (ws?.readyState === WebSocket.OPEN) ws.send(payload)
      })
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        onMessage(data)
      } catch {
        // ignore parse errors
      }
    }

    ws.onclose = () => {
      if (!closed) {
        reconnectTimer = setTimeout(connect, 3000)
      }
    }

    ws.onerror = () => {
      ws?.close()
    }
  }

  connect()

  return {
    send(data: Record<string, unknown>) {
      const payload = JSON.stringify(data)
      if (ws?.readyState === WebSocket.OPEN) {
        ws.send(payload)
      } else if (ws?.readyState === WebSocket.CONNECTING) {
        pendingQueue.push(payload)
      }
    },
    close() {
      closed = true
      if (reconnectTimer) clearTimeout(reconnectTimer)
      ws?.close()
    },
  }
}

export function useWebSocket() {
  const connectionsRef = useRef<ReturnType<typeof createConnection>[]>([])
  const { addMessage, setTyping, clearTyping } = useChatStore()
  const subscribedChannelsRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    const token = getToken()
    if (!token) return

    // Message connection — receives raw MessageResponse objects from broadcasts
    const msgConn = createConnection('/messages', (data: any) => {
      if (data.id && data.content !== undefined) {
        addMessage(data)
      }
    })
    if (msgConn) connectionsRef.current.push(msgConn)

    // Typing connection
    const typingConn = createConnection('/typing', (data: any) => {
      if (data.type === 'typing') {
        setTyping(data.channelId, data.userId, data.username)
      } else if (data.type === 'stop_typing') {
        clearTyping(data.channelId, data.userId)
      }
    })
    if (typingConn) connectionsRef.current.push(typingConn)

    // Presence connection
    createConnection('/presence', () => {})

    return () => {
      connectionsRef.current.forEach((c) => c?.close())
      connectionsRef.current = []
      subscribedChannelsRef.current.clear()
    }
  }, [])

  const subscribeToChannel = useCallback((channelId: string) => {
    if (subscribedChannelsRef.current.has(channelId)) return
    subscribedChannelsRef.current.add(channelId)

    const msgConn = connectionsRef.current[0]
    if (msgConn) {
      msgConn.send({ type: 'subscribe', channelId })
    }

    const typingConn = connectionsRef.current[1]
    if (typingConn) {
      typingConn.send({ type: 'subscribe', channelId })
    }
  }, [])

  const unsubscribeFromChannel = useCallback((channelId: string) => {
    subscribedChannelsRef.current.delete(channelId)
    const msgConn = connectionsRef.current[0]
    if (msgConn) {
      msgConn.send({ type: 'unsubscribe', channelId })
    }
  }, [])

  const sendTyping = useCallback((channelId: string) => {
    const typingConn = connectionsRef.current[1]
    if (!typingConn) return

    const { user } = useAuthStore.getState()
    typingConn.send({
      type: 'typing',
      channelId,
      username: user?.username || 'Unknown',
    })
  }, [])

  const sendStopTyping = useCallback((channelId: string) => {
    const typingConn = connectionsRef.current[1]
    if (!typingConn) return

    typingConn.send({
      type: 'stop_typing',
      channelId,
    })
  }, [])

  return { subscribeToChannel, unsubscribeFromChannel, sendTyping, sendStopTyping }
}
