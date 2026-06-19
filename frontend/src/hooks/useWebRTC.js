import { useRef, useState, useCallback } from 'react'
import { rtcConfig } from '../utils/webrtcConfig'
import { SOCKET_EVENTS } from '../utils/constants'

export const useWebRTC = (socket, localStream) => {

  // Stores all active peer connections
  // { userId: RTCPeerConnection }
  const peerConnections = useRef({})

  // Stores all remote video streams
  // { userId: MediaStream }
  const [remoteStreams, setRemoteStreams] = useState({})

  // ── CREATE PEER CONNECTION ─────────────────────────────────
  // Called whenever we need to connect to a new user
  // Sets up all the event handlers on the RTCPeerConnection
  const createPeerConnection = useCallback((targetUserId) => {

    // Don't create duplicate connections
    if (peerConnections.current[targetUserId]) {
      return peerConnections.current[targetUserId]
    }

    console.log(`🔗 Creating peer connection with: ${targetUserId}`)

    const pc = new RTCPeerConnection(rtcConfig)

    // Add our local video/audio tracks to the connection
    // This is what the other user will receive
    if (localStream) {
      localStream.getTracks().forEach(track => {
        pc.addTrack(track, localStream)
        console.log(`➕ Added track: ${track.kind}`)
      })
    }

    // When we receive the remote user's video/audio
    // This fires when the other user's tracks arrive
    pc.ontrack = (event) => {
      console.log(`📹 Received remote track from: ${targetUserId}`)
      setRemoteStreams(prev => ({
        ...prev,
        [targetUserId]: event.streams[0]
      }))
    }

    // When our browser discovers a network path (ICE candidate)
    // We must send it to the other user via the signaling server
    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        console.log(`🧊 Sending ICE candidate to: ${targetUserId}`)
        socket.emit(SOCKET_EVENTS.ICE_CANDIDATE, {
          targetUserId,
          candidate: event.candidate,
        })
      }
    }

    // Log connection state changes for debugging
    pc.onconnectionstatechange = () => {
      console.log(`🔄 Connection state with ${targetUserId}: ${pc.connectionState}`)

      if (
        pc.connectionState === 'disconnected' ||
        pc.connectionState === 'failed' ||
        pc.connectionState === 'closed'
      ) {
        console.log(`❌ Peer ${targetUserId} disconnected`)
        removePeer(targetUserId)
      }
    }

    // Log ICE connection state
    pc.oniceconnectionstatechange = () => {
      console.log(`🧊 ICE state with ${targetUserId}: ${pc.iceConnectionState}`)
    }

    // Store the connection
    peerConnections.current[targetUserId] = pc
    return pc

  }, [localStream, socket])

  // ── INITIATE CALL ──────────────────────────────────────────
  // Called by the NEW user joining the room
  // They call every existing user
  // Flow: create offer → set local desc → send offer via socket
  const initiateCall = useCallback(async (targetUserId) => {
    try {
      console.log(`📞 Initiating call to: ${targetUserId}`)

      const pc    = createPeerConnection(targetUserId)
      const offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      })

      await pc.setLocalDescription(offer)

      socket?.emit(SOCKET_EVENTS.VIDEO_OFFER, {
        targetUserId,
        offer,
      })

      console.log(`📤 Sent offer to: ${targetUserId}`)

    } catch (err) {
      console.error('❌ initiateCall error:', err.message)
    }
  }, [createPeerConnection, socket])

  // ── HANDLE OFFER ──────────────────────────────────────────
  // Called when WE receive an offer from someone else
  // Flow: create answer → set both descs → send answer via socket
  const handleOffer = useCallback(async (callerId, offer) => {
    try {
      console.log(`📥 Received offer from: ${callerId}`)

      const pc = createPeerConnection(callerId)

      await pc.setRemoteDescription(new RTCSessionDescription(offer))

      const answer = await pc.createAnswer()
      await pc.setLocalDescription(answer)

      socket?.emit(SOCKET_EVENTS.VIDEO_ANSWER, {
        targetUserId: callerId,
        answer,
      })

      console.log(`📤 Sent answer to: ${callerId}`)

    } catch (err) {
      console.error('❌ handleOffer error:', err.message)
    }
  }, [createPeerConnection, socket])

  // ── HANDLE ANSWER ─────────────────────────────────────────
  // Called when WE receive an answer to our offer
  // Completes the SDP negotiation
  const handleAnswer = useCallback(async (callerId, answer) => {
    try {
      console.log(`📥 Received answer from: ${callerId}`)

      const pc = peerConnections.current[callerId]
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(answer))
        console.log(`✅ SDP exchange complete with: ${callerId}`)
      }

    } catch (err) {
      console.error('❌ handleAnswer error:', err.message)
    }
  }, [])

  // ── HANDLE ICE CANDIDATE ───────────────────────────────────
  // Called when we receive an ICE candidate from the other peer
  // Adds it to our peer connection so browsers can find each other
  const handleIceCandidate = useCallback(async (senderId, candidate) => {
    try {
      const pc = peerConnections.current[senderId]
      if (pc && candidate) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate))
        console.log(`🧊 Added ICE candidate from: ${senderId}`)
      }
    } catch (err) {
      console.error('❌ handleIceCandidate error:', err.message)
    }
  }, [])

  // ── REMOVE PEER ────────────────────────────────────────────
  // Called when a user leaves the room
  // Closes their connection and removes their video
  const removePeer = useCallback((userId) => {
    console.log(`🗑️  Removing peer: ${userId}`)

    if (peerConnections.current[userId]) {
      peerConnections.current[userId].close()
      delete peerConnections.current[userId]
    }

    setRemoteStreams(prev => {
      const updated = { ...prev }
      delete updated[userId]
      return updated
    })
  }, [])

  // ── CLOSE ALL CONNECTIONS ──────────────────────────────────
  // Called when WE leave the room
  const closeAllConnections = useCallback(() => {
    console.log('🗑️  Closing all peer connections')

    Object.values(peerConnections.current).forEach(pc => pc.close())
    peerConnections.current = {}
    setRemoteStreams({})
  }, [])

  return {
    remoteStreams,
    peerConnections,
    initiateCall,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    removePeer,
    closeAllConnections,
  }
}