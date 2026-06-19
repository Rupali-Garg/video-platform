import ChatMessage from '../models/ChatMessage.js'

export const chatHandler = (io, socket) => {

  // ── SEND MESSAGE ─────────────────────────────────────────
  // When does this fire?
  //   User types a message and presses Enter or Send.
  //
  // What happens?
  //   1. Message is broadcast to everyone else in the room
  //   2. Message is saved to MongoDB for history
  //
  // Note: The sender does NOT receive their own message via socket.
  //   The frontend adds it locally with isOwn: true immediately.
  //   This avoids seeing the message twice.
  socket.on('send-message', async (messageData) => {
    try {
      const { roomId, text, sender, timestamp } = messageData

      if (!roomId || !text?.trim()) return

      console.log(`💬 Message in ${roomId} from ${sender?.name}: ${text}`)

      // Broadcast to everyone ELSE in the room
      // socket.to() excludes the sender
      socket.to(roomId).emit('receive-message', {
        id:         Date.now(),
        roomId,
        text:       text.trim(),
        sender,
        senderName: sender?.name,
        timestamp:  timestamp || new Date().toISOString(),
        isOwn:      false,
      })

      // Save to MongoDB
      await ChatMessage.create({
        roomId,
        senderId:   socket.userId,
        senderName: sender?.name || 'Anonymous',
        message:    text.trim(),
        timestamp:  timestamp ? new Date(timestamp) : new Date(),
      })

    } catch (err) {
      console.error('❌ send-message error:', err.message)
    }
  })
}