import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate }           from 'react-router-dom'
import { useAuth }                          from '../context/AuthContext'
import { useSocket }                        from '../context/SocketContext'
import { useMediaStream }                   from '../hooks/useMediaStream'
import { useWebRTC }                        from '../hooks/useWebRTC'
import { useChat }                          from '../hooks/useChat'
import VideoGrid                            from '../room/VideoGrid'
import ControlsBar                          from '../room/ControlsBar'
import ChatPanel                            from '../room/ChatPanel'
import ParticipantsList                     from '../room/ParticipantsList'
import Loader                               from '../common/Loader'
import { SOCKET_EVENTS }                    from '../utils/constants'

const VideoRoomPage = () => {
  const { roomId }  = useParams()
  const navigate    = useNavigate()
  const { user }    = useAuth()
  const { socket }  = useSocket()

  const [participants,     setParticipants]     = useState([])
  const [showChat,         setShowChat]         = useState(false)
  const [showParticipants, setShowParticipants] = useState(false)
  const [isReady,          setIsReady]          = useState(false)
  const [error,            setError]            = useState('')

  // ── Media Stream ─────────────────────────────────────────
  const {
    localStream, isVideoOn, isAudioOn,
    startStream, toggleVideo, toggleAudio, stopStream,
  } = useMediaStream()

  // ── WebRTC ───────────────────────────────────────────────
  const {
    remoteStreams,
    initiateCall,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    removePeer,
    closeAllConnections,
  } = useWebRTC(socket, localStream)

  // ── Chat ─────────────────────────────────────────────────
  const { messages, sendMessage } = useChat(socket, roomId)

  // ── Step 1: Get camera/mic then join room ─────────────────
  useEffect(() => {
    if (!socket) return

    const init = async () => {
      try {
        const stream = await startStream()
        if (!stream) {
          setError('Could not access camera/mic. Please allow permissions.')
          return
        }
        setIsReady(true)

        // Join the socket room
        socket.emit(SOCKET_EVENTS.JOIN_ROOM, {
          roomId,
          userId: user._id,
          name:   user.name,
        })
        console.log(`🚪 Joined room: ${roomId}`)

      } catch (err) {
        setError('Failed to access camera: ' + err.message)
      }
    }

    init()

    // Cleanup when component unmounts
    return () => {
      stopStream()
      closeAllConnections()
      socket.emit(SOCKET_EVENTS.LEAVE_ROOM, { roomId })
    }
  }, [socket])

  // ── Step 2: Listen for socket events ─────────────────────
  useEffect(() => {
    if (!socket || !isReady) return

    // ── existing-users ──────────────────────────────────────
    // We just joined. Server sends us the list of people already here.
    // We call each of them.
    socket.on(SOCKET_EVENTS.EXISTING_USERS, (users) => {
      console.log(`👥 Existing users in room:`, users.map(u => u.name))
      setParticipants(users)
      users.forEach(u => {
        initiateCall(u.userId)
      })
    })

    // ── user-joined ─────────────────────────────────────────
    // Someone new joined. They will call us (we don't call them).
    // We just add them to participants list.
    socket.on(SOCKET_EVENTS.USER_JOINED, (newUser) => {
      console.log(`👤 ${newUser.name} joined the room`)
      setParticipants(prev => {
        if (prev.find(p => p.userId === newUser.userId)) return prev
        return [...prev, newUser]
      })
    })

    // ── user-left ───────────────────────────────────────────
    // Someone left. Close their connection. Remove their video.
    socket.on(SOCKET_EVENTS.USER_LEFT, (userId) => {
      console.log(`👋 User ${userId} left the room`)
      setParticipants(prev => prev.filter(p => p.userId !== userId))
      removePeer(userId)
    })

    // ── video-offer ─────────────────────────────────────────
    // We received an offer from someone who wants to connect.
    socket.on(SOCKET_EVENTS.VIDEO_OFFER, ({ callerId, offer }) => {
      console.log(`📥 Received video offer from: ${callerId}`)
      handleOffer(callerId, offer)
    })

    // ── video-answer ────────────────────────────────────────
    // We received an answer to our offer.
    socket.on(SOCKET_EVENTS.VIDEO_ANSWER, ({ callerId, answer }) => {
      console.log(`📥 Received video answer from: ${callerId}`)
      handleAnswer(callerId, answer)
    })

    // ── ice-candidate ───────────────────────────────────────
    // We received an ICE candidate from a peer.
    socket.on(SOCKET_EVENTS.ICE_CANDIDATE, ({ senderId, candidate }) => {
      handleIceCandidate(senderId, candidate)
    })

    // ── user-video-toggle ───────────────────────────────────
    socket.on(SOCKET_EVENTS.USER_VIDEO_TOGGLE, ({ userId, isVideoOn }) => {
      setParticipants(prev =>
        prev.map(p => p.userId === userId ? { ...p, isVideoOn } : p)
      )
    })

    // ── user-audio-toggle ───────────────────────────────────
    socket.on(SOCKET_EVENTS.USER_AUDIO_TOGGLE, ({ userId, isAudioOn }) => {
      setParticipants(prev =>
        prev.map(p => p.userId === userId ? { ...p, isAudioOn } : p)
      )
    })

    // Cleanup listeners when effect re-runs
    return () => {
      socket.off(SOCKET_EVENTS.EXISTING_USERS)
      socket.off(SOCKET_EVENTS.USER_JOINED)
      socket.off(SOCKET_EVENTS.USER_LEFT)
      socket.off(SOCKET_EVENTS.VIDEO_OFFER)
      socket.off(SOCKET_EVENTS.VIDEO_ANSWER)
      socket.off(SOCKET_EVENTS.ICE_CANDIDATE)
      socket.off(SOCKET_EVENTS.USER_VIDEO_TOGGLE)
      socket.off(SOCKET_EVENTS.USER_AUDIO_TOGGLE)
    }
  }, [socket, isReady])

  // ── Controls ──────────────────────────────────────────────
  const handleToggleVideo = () => {
    toggleVideo()
    socket?.emit(SOCKET_EVENTS.TOGGLE_VIDEO, {
      roomId,
      isVideoOn: !isVideoOn,
    })
  }

  const handleToggleAudio = () => {
    toggleAudio()
    socket?.emit(SOCKET_EVENTS.TOGGLE_AUDIO, {
      roomId,
      isAudioOn: !isAudioOn,
    })
  }

  const handleLeave = () => {
    stopStream()
    closeAllConnections()
    socket?.emit(SOCKET_EVENTS.LEAVE_ROOM, { roomId })
    navigate('/dashboard')
  }

  // ── Screen Share ──────────────────────────────────────────
  const [isSharing, setIsSharing] = useState(false)

  const handleShareScreen = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      })
      setIsSharing(true)

      const screenTrack = screenStream.getVideoTracks()[0]

      // Replace video track in all peer connections
      Object.values(peerConnections?.current || {}).forEach(pc => {
        const sender = pc.getSenders().find(s => s.track?.kind === 'video')
        if (sender) sender.replaceTrack(screenTrack)
      })

      // When user stops sharing via browser button
      screenTrack.onended = () => {
        setIsSharing(false)
      }
    } catch (err) {
      console.error('Screen share error:', err.message)
    }
  }

  // ── Error Screen ──────────────────────────────────────────
  if (error) return (
    <div className="min-h-screen bg-dark-900 flex items-center
      justify-center p-4">
      <div className="card max-w-md text-center">
        <div className="text-5xl mb-4">📷</div>
        <h2 className="text-xl font-bold mb-2">Camera Access Required</h2>
        <p className="text-gray-400 mb-4">{error}</p>
        <button onClick={() => navigate('/dashboard')}
          className="btn-primary">
          Back to Dashboard
        </button>
      </div>
    </div>
  )

  // ── Loading Screen ────────────────────────────────────────
  if (!isReady) return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <Loader size="lg" text="Setting up your camera and mic..." />
    </div>
  )

  // ── Main Room UI ──────────────────────────────────────────
  return (
    <div className="h-screen bg-dark-900 flex flex-col overflow-hidden">

      {/* Room Header */}
      <div className="h-12 bg-gray-900 border-b border-gray-800
        flex items-center justify-between px-6 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-white text-sm font-mono font-bold">
            {roomId}
          </span>
        </div>
        <span className="text-gray-400 text-sm">
          {participants.length + 1} participant{participants.length !== 0 ? 's' : ''}
        </span>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">

        {/* Video Grid */}
        <div className="flex-1 overflow-hidden">
          <VideoGrid
            localStream={localStream}
            remoteStreams={remoteStreams}
            participants={participants}
            localUser={user}
            isVideoOn={isVideoOn}
            isAudioOn={isAudioOn}
          />
        </div>

        {/* Chat Sidebar */}
        {showChat && (
          <ChatPanel
            messages={messages}
            onSend={(text) => sendMessage(text, user)}
            onClose={() => setShowChat(false)}
          />
        )}

        {/* Participants Sidebar */}
        {showParticipants && (
          <ParticipantsList
            participants={participants}
            localUser={user}
            onClose={() => setShowParticipants(false)}
          />
        )}
      </div>

      {/* Controls Bar */}
      <ControlsBar
        isVideoOn={isVideoOn}
        isAudioOn={isAudioOn}
        isSharing={isSharing}
        onToggleVideo={handleToggleVideo}
        onToggleAudio={handleToggleAudio}
        onShareScreen={handleShareScreen}
        onStopShare={() => setIsSharing(false)}
        onLeave={handleLeave}
        onToggleChat={() => {
          setShowChat(prev => !prev)
          setShowParticipants(false)
        }}
        onToggleParticipants={() => {
          setShowParticipants(prev => !prev)
          setShowChat(false)
        }}
        participantCount={participants.length + 1}
      />
    </div>
  )
}

export default VideoRoomPage