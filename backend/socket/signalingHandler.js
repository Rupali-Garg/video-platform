// This file handles WebRTC signaling
// The server is just a RELAY — it never touches the actual video data
// It only passes messages between peers so they can connect directly

export const signalingHandler = (io, socket) => {

  // ── VIDEO OFFER ──────────────────────────────────────────
  // When does this fire?
  //   User A joins a room where User B already is.
  //   User A creates an RTCPeerConnection and an "offer" (SDP).
  //   User A sends that offer to User B via this event.
  //
  // What is SDP?
  //   Session Description Protocol — describes what codecs,
  //   formats, and capabilities User A's browser supports.
  //
  // Flow:
  //   User A → server (video-offer) → User B
  socket.on('video-offer', ({ targetUserId, offer }) => {
    try {
      console.log(`📤 video-offer | from: ${socket.userId} → to: ${targetUserId}`)

      const targetSocket = findSocketByUserId(io, targetUserId)

      if (targetSocket) {
        targetSocket.emit('video-offer', {
          callerId: socket.userId,
          offer,
        })
      } else {
        console.warn(`⚠️  video-offer: target ${targetUserId} not found`)
      }
    } catch (err) {
      console.error('❌ video-offer error:', err.message)
    }
  })

  // ── VIDEO ANSWER ─────────────────────────────────────────
  // When does this fire?
  //   User B receives User A's offer.
  //   User B creates an answer (their own SDP).
  //   User B sends the answer back to User A.
  //
  // Flow:
  //   User B → server (video-answer) → User A
  socket.on('video-answer', ({ targetUserId, answer }) => {
    try {
      console.log(`📤 video-answer | from: ${socket.userId} → to: ${targetUserId}`)

      const targetSocket = findSocketByUserId(io, targetUserId)

      if (targetSocket) {
        targetSocket.emit('video-answer', {
          callerId: socket.userId,
          answer,
        })
      } else {
        console.warn(`⚠️  video-answer: target ${targetUserId} not found`)
      }
    } catch (err) {
      console.error('❌ video-answer error:', err.message)
    }
  })

  // ── ICE CANDIDATE ────────────────────────────────────────
  // When does this fire?
  //   After offer/answer exchange, both browsers discover
  //   their network paths (candidates).
  //   Each candidate is sent to the other peer.
  //   This continues until a working path is found.
  //
  // What is ICE?
  //   Interactive Connectivity Establishment.
  //   Finds the best network route between two browsers.
  //   Tries: local network → public IP → TURN relay
  //
  // Flow:
  //   User A → server (ice-candidate) → User B (and vice versa)
  socket.on('ice-candidate', ({ targetUserId, candidate }) => {
    try {
      console.log(`🧊 ice-candidate | from: ${socket.userId} → to: ${targetUserId}`)

      const targetSocket = findSocketByUserId(io, targetUserId)

      if (targetSocket) {
        targetSocket.emit('ice-candidate', {
          senderId: socket.userId,
          candidate,
        })
      }
    } catch (err) {
      console.error('❌ ice-candidate error:', err.message)
    }
  })
}

// ── HELPER: Find socket by userId ─────────────────────────────
// We need this because Socket.io tracks by socketId,
// but our WebRTC code uses userId
const findSocketByUserId = (io, userId) => {
  for (const [, socket] of io.sockets.sockets) {
    if (socket.userId === userId) return socket
  }
  return null
}