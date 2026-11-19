import { Client, IMessage } from '@stomp/stompjs'
import SockJS from 'sockjs-client'

class WebRTCService {
  private stompClient: Client | null = null
  private peerConnection: RTCPeerConnection | null = null
  private localStream: MediaStream | null = null
  private remoteStream: MediaStream | null = null
  private onRemoteStream: ((stream: MediaStream) => void) | null = null
  private onCallEnded: (() => void) | null = null
  private currentUserId: string | null = null
  private pendingCandidates: RTCIceCandidateInit[] = []
  private targetUserId: string | null = null

  private readonly STUN_SERVERS: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      {
        urls: import.meta.env.VITE_TURN_URL || 'turn:turn.example.com:3478',
        username: import.meta.env.VITE_TURN_USERNAME || '',
        credential: import.meta.env.VITE_TURN_CREDENTIAL || '',
      },
    ],
  }

  connect(userId: string, token: string) {
    this.currentUserId = userId
    this.stompClient = new Client({
      webSocketFactory: () => new SockJS(`/ws/call`),
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        this.stompClient?.subscribe(`/user/queue/call`, (message: IMessage) => {
          this.handleSignalingMessage(JSON.parse(message.body))
        })
      },
      onStompError: (frame) => {
        console.error('STOMP error:', frame.headers['message'])
      },
    })
    this.stompClient.activate()
  }

  disconnect() {
    this.endCall()
    this.stompClient?.deactivate()
    this.stompClient = null
    this.currentUserId = null
  }

  async startCall(targetUserId: string) {
    this.targetUserId = targetUserId
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
      this.peerConnection = new RTCPeerConnection(this.STUN_SERVERS)
      this.setupPeerConnectionListeners()

      this.localStream.getTracks().forEach((track) => {
        this.peerConnection?.addTrack(track, this.localStream!)
      })

      const offer = await this.peerConnection.createOffer()
      await this.peerConnection.setLocalDescription(offer)

      this.stompClient?.publish({
        destination: '/app/call.offer',
        body: JSON.stringify({ targetUserId, offer }),
      })
    } catch (err) {
      console.error('Failed to start call:', err)
    }
  }

  async answerCall(data: any) {
    this.targetUserId = data.from
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
      this.peerConnection = new RTCPeerConnection(this.STUN_SERVERS)
      this.setupPeerConnectionListeners()

      this.localStream.getTracks().forEach((track) => {
        this.peerConnection?.addTrack(track, this.localStream!)
      })

      await this.peerConnection.setRemoteDescription(new RTCSessionDescription(data.offer))

      for (const candidate of this.pendingCandidates) {
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate))
      }
      this.pendingCandidates = []

      const answer = await this.peerConnection.createAnswer()
      await this.peerConnection.setLocalDescription(answer)

      this.stompClient?.publish({
        destination: '/app/call.answer',
        body: JSON.stringify({ targetUserId: data.from, answer }),
      })
    } catch (err) {
      console.error('Failed to answer call:', err)
    }
  }

  endCall() {
    this.peerConnection?.close()
    this.peerConnection = null
    this.localStream?.getTracks().forEach((t) => t.stop())
    this.localStream = null
    this.remoteStream = null
    this.pendingCandidates = []

    if (this.targetUserId) {
      this.stompClient?.publish({
        destination: '/app/call.end',
        body: JSON.stringify({ targetUserId: this.targetUserId }),
      })
    }
    this.targetUserId = null
    this.onCallEnded?.()
  }

  toggleMute() {
    const audioTrack = this.localStream?.getAudioTracks()[0]
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled
      const muted = !audioTrack.enabled
      if (this.targetUserId) {
        this.stompClient?.publish({
          destination: '/app/call.mute',
          body: JSON.stringify({ targetUserId: this.targetUserId, muted }),
        })
      }
      return muted
    }
    return false
  }

  toggleVideo() {
    const videoTrack = this.localStream?.getVideoTracks()[0]
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled
      return videoTrack.enabled
    }
    return false
  }

  onRemoteStreamCallback(cb: (stream: MediaStream) => void) {
    this.onRemoteStream = cb
  }

  onCallEndedCallback(cb: () => void) {
    this.onCallEnded = cb
  }

  private setupPeerConnectionListeners() {
    if (!this.peerConnection) return

    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate && this.targetUserId) {
        this.stompClient?.publish({
          destination: '/app/call.ice-candidate',
          body: JSON.stringify({ targetUserId: this.targetUserId, candidate: event.candidate }),
        })
      }
    }

    this.peerConnection.ontrack = (event) => {
      this.remoteStream = event.streams[0]
      this.onRemoteStream?.(this.remoteStream)
    }

    this.peerConnection.oniceconnectionstatechange = () => {
      if (this.peerConnection?.iceConnectionState === 'disconnected' || this.peerConnection?.iceConnectionState === 'failed') {
        this.onCallEnded?.()
      }
    }
  }

  private async handleSignalingMessage(data: any) {
    if (data.answer && this.peerConnection) {
      await this.peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer))
      for (const candidate of this.pendingCandidates) {
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate))
      }
      this.pendingCandidates = []
    } else if (data.iceCandidate && this.peerConnection) {
      try {
        if (this.peerConnection.remoteDescription) {
          await this.peerConnection.addIceCandidate(new RTCIceCandidate(data.iceCandidate))
        } else {
          this.pendingCandidates.push(data.iceCandidate)
        }
      } catch (err) {
        console.error('Failed to add ICE candidate:', err)
      }
    } else if (data.offer) {
      this.answerCall(data)
    } else if (data.type === 'end') {
      this.endCall()
    }
  }
}

export const webRTCService = new WebRTCService()
