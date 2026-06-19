// In-memory room store
// Structure: Map { roomId => [ { socketId, userId, name, isVideoOn, isAudioOn } ] }
const rooms = new Map()

export const roomHandler = (io, socket) => {

  // ── JOIN ROOM ────────────────────────────────────────────
  // Fired when user enters a meeting room
  // Flow:
  //   1. Socket joins the Socket.io room
  //   2. We send existing users to the NEW user (so they know who to call)
  //   3. We tell EXISTING users that a new person joined
  //   4. We add the new user to our rooms Map
  socket.on('join-room', ({ roomId, userId, name }) => {
    try {
      // Step 1: Join the Socket.io room channel
      socket.join(roomId)
      socket.currentRoom = roomId  // store for disconnect handler

      // Step 2: Get existing users in this room
      const existingUsers = rooms.get(roomId) || []

      // Send existing users ONLY to the user who just joined
      // Frontend uses this list to initiate calls to each person
      socket.emit('existing-users', existingUsers)

      // Step 3: Tell EVERYONE ELSE in the room about the new user
      // Frontend uses this to know a new person arrived
      socket.to(roomId).emit('user-joined', {
        socketId: socket.id,
        userId,
        name,
        isVideoOn: true,
        isAudioOn: true,
      })

      // Step 4: Add this user to our rooms Map
      const newUser = {
        socketId:  socket.id,
        userId,
        name,
        isVideoOn: true,
        isAudioOn: true,
      }
      rooms.set(roomId, [...existingUsers, newUser])

      console.log(`👤 ${name} joined room ${roomId} | Total: ${existingUsers.length + 1}`)

      // Log current room state
      console.log(`📋 Room ${roomId} users:`,
        rooms.get(roomId).map(u => u.name).join(', '))

    } catch (err) {
      console.error('❌ join-room error:', err.message)
    }
  })

  // ── LEAVE ROOM ───────────────────────────────────────────
  // Fired when user clicks "Leave" button
  socket.on('leave-room', ({ roomId }) => {
    handleLeave(io, socket, roomId)
  })

  // ── TOGGLE VIDEO ─────────────────────────────────────────
  // Fired when user clicks camera button
  // Broadcasts new video state to everyone else in the room
  socket.on('toggle-video', ({ roomId, isVideoOn }) => {
    try {
      // Update state in our rooms Map
      updateUserState(roomId, socket.id, { isVideoOn })

      // Tell everyone else in the room
      socket.to(roomId).emit('user-video-toggle', {
        userId: socket.userId,
        isVideoOn,
      })
    } catch (err) {
      console.error('❌ toggle-video error:', err.message)
    }
  })

  // ── TOGGLE AUDIO ─────────────────────────────────────────
  // Fired when user clicks mic button
  socket.on('toggle-audio', ({ roomId, isAudioOn }) => {
    try {
      updateUserState(roomId, socket.id, { isAudioOn })

      socket.to(roomId).emit('user-audio-toggle', {
        userId: socket.userId,
        isAudioOn,
      })
    } catch (err) {
      console.error('❌ toggle-audio error:', err.message)
    }
  })

  // ── DISCONNECT ───────────────────────────────────────────
  // Fired automatically when browser closes / network drops
  socket.on('disconnect', () => {
    const roomId = socket.currentRoom
    if (roomId) {
      handleLeave(io, socket, roomId)
    }
  })
}

// ── HELPER: Remove user from room ─────────────────────────────
const handleLeave = (io, socket, roomId) => {
  try {
    socket.leave(roomId)

    const users = rooms.get(roomId) || []
    const user  = users.find(u => u.socketId === socket.id)

    if (user) {
      // Remove user from Map
      const updated = users.filter(u => u.socketId !== socket.id)

      if (updated.length === 0) {
        // Nobody left — delete the room entirely
        rooms.delete(roomId)
        console.log(`🗑️  Room ${roomId} deleted (empty)`)
      } else {
        rooms.set(roomId, updated)
      }

      // Tell everyone remaining that this user left
      io.to(roomId).emit('user-left', user.userId)
      console.log(`👋 ${user.name} left room ${roomId} | Remaining: ${updated.length}`)
    }
  } catch (err) {
    console.error('❌ leave-room error:', err.message)
  }
}

// ── HELPER: Update user state in room ─────────────────────────
const updateUserState = (roomId, socketId, updates) => {
  const users = rooms.get(roomId) || []
  const updated = users.map(u =>
    u.socketId === socketId ? { ...u, ...updates } : u
  )
  rooms.set(roomId, updated)
}

// ── EXPORT for debugging ───────────────────────────────────────
export const getRooms = () => rooms