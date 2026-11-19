import { useState, useEffect, useRef } from 'react'
import { webRTCService } from '../../lib/webrtc'
import { HiMicrophone, HiVideoCamera, HiPhone, HiX } from 'react-icons/hi'

interface Props {
  userId: string
  targetUserId: string
  targetUsername: string
  incoming: boolean
  offer?: any
  onClose: () => void
}

export default function CallPanel({ userId, targetUsername, incoming, offer, onClose }: Props) {
  const [callState, setCallState] = useState<'ringing' | 'connecting' | 'connected' | 'ended'>(
    incoming ? 'ringing' : 'connecting'
  )
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [duration, setDuration] = useState(0)
  const [position, setPosition] = useState({ x: window.innerWidth - 420, y: 80 })
  const [dragging, setDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const durationRef = useRef<ReturnType<typeof setInterval>>()
  const connectedRef = useRef(false)

  useEffect(() => {
    webRTCService.connect(userId, localStorage.getItem('accessToken') || '')
    webRTCService.onRemoteStreamCallback((stream) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream
      }
    })
    webRTCService.onCallEndedCallback(() => {
      setCallState('ended')
      connectedRef.current = false
    })

    if (incoming && offer) {
      webRTCService.answerCall(offer)
      setCallState('connecting')
    }

    return () => {
      webRTCService.disconnect()
      clearInterval(durationRef.current)
    }
  }, [])

  useEffect(() => {
    if (callState === 'connected' && !connectedRef.current) {
      connectedRef.current = true
      durationRef.current = setInterval(() => {
        setDuration((d) => d + 1)
      }, 1000)
    }
    if (callState === 'ended') {
      clearInterval(durationRef.current)
    }
  }, [callState])

  useEffect(() => {
    if (localVideoRef.current && webRTCService['localStream']) {
      localVideoRef.current.srcObject = webRTCService['localStream']
    }
  }, [callState])

  const handleAcceptIncoming = async () => {
    setCallState('connecting')
  }

  const handleEndCall = () => {
    webRTCService.endCall()
    setCallState('ended')
    onClose()
  }

  const handleMute = () => {
    const muted = webRTCService.toggleMute()
    setIsMuted(muted)
  }

  const handleVideoToggle = () => {
    const on = webRTCService.toggleVideo()
    setIsVideoOff(!on)
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    setDragging(true)
    setDragOffset({ x: e.clientX - position.x, y: e.clientY - position.y })
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!dragging) return
      setPosition({ x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y })
    }
    const handleMouseUp = () => setDragging(false)
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [dragging, dragOffset])

  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
  }

  return (
    <div
      className="call-panel"
      style={{ left: position.x, top: position.y }}
    >
      <div className="relative" onMouseDown={handleMouseDown} style={{ cursor: dragging ? 'grabbing' : 'grab' }}>
        <video
          ref={remoteVideoRef}
          autoPlay playsInline
          className="call-video"
        />
        <video
          ref={localVideoRef}
          autoPlay playsInline muted
          className="call-video-pip"
        />
        {callState === 'ringing' && (
          <div className="call-overlay">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-3 animate-pulse" style={{ background: 'var(--accent)' }}>
              <HiPhone size={28} className="text-white" />
            </div>
            <p className="text-white font-semibold text-lg">Incoming Call</p>
            <p className="text-white/60 text-sm">{targetUsername}</p>
          </div>
        )}
        {callState === 'ended' && (
          <div className="call-overlay">
            <p className="text-white font-semibold text-lg">Call Ended</p>
            <p className="text-white/40 text-sm mt-1">{formatDuration(duration)}</p>
          </div>
        )}
      </div>

      <div className="call-controls">
        {callState === 'ringing' ? (
          <>
            <button
              onClick={handleAcceptIncoming}
              className="call-btn call-btn-accept"
            >
              <HiPhone size={20} />
            </button>
            <button
              onClick={handleEndCall}
              className="call-btn call-btn-end"
            >
              <HiX size={20} />
            </button>
          </>
        ) : callState === 'connected' ? (
          <>
            <button
              onClick={handleMute}
              className={`call-btn ${isMuted ? 'call-btn-action active' : 'call-btn-action'}`}
            >
              <HiMicrophone size={20} />
            </button>
            <button
              onClick={handleEndCall}
              className="call-btn-end" style={{ width: 56, height: 56 }}
            >
              <HiPhone size={22} className="text-white rotate-135" />
            </button>
            <button
              onClick={handleVideoToggle}
              className={`call-btn ${isVideoOff ? 'call-btn-action active' : 'call-btn-action'}`}
            >
              <HiVideoCamera size={20} />
            </button>
          </>
        ) : callState === 'connecting' ? (
          <p className="text-white/60 text-sm">Connecting...</p>
        ) : (
          <button
            onClick={onClose}
            className="btn btn-ghost text-white"
          >
            Close
          </button>
        )}
      </div>

      {callState === 'connected' && (
        <div className="call-duration">
          {formatDuration(duration)}
        </div>
      )}
    </div>
  )
}
