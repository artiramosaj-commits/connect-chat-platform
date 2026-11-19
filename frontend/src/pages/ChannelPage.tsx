import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useChatStore } from '../store/chatStore'
import { useServerStore } from '../store/serverStore'
import { useWebSocket } from '../lib/useWebSocket'
import type { ServerDetail } from '../types'
import ChatWindow from '../components/chat/ChatWindow'

export default function ChannelPage() {
  const { serverId, channelId } = useParams()
  const navigate = useNavigate()
  const { currentServer, fetchServer } = useServerStore()
  const { setCurrentChannel } = useChatStore()
  const { subscribeToChannel, unsubscribeFromChannel } = useWebSocket()

  useEffect(() => {
    if (serverId) {
      fetchServer(serverId)
    }
  }, [serverId])

  useEffect(() => {
    if (currentServer && channelId) {
      const server = currentServer as unknown as ServerDetail
      const channel = server.channels?.find((c: { id: string }) => c.id === channelId)
      if (channel) {
        setCurrentChannel(channel)
      } else {
        navigate(`/servers/${serverId}`)
      }
    }
  }, [currentServer, channelId])

  useEffect(() => {
    if (channelId) {
      subscribeToChannel(channelId)
      return () => unsubscribeFromChannel(channelId)
    }
  }, [channelId])

  if (!channelId) return null

  return <ChatWindow />
}
