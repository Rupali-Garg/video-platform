import jwt from 'jsonwebtoken'
import { roomHandler }      from './roomHandler.js'
import { signalingHandler } from './signalingHandler.js'
import { chatHandler }      from './chatHandler.js'

export const initSocket = (io) => {

  // ── Authenticate every socket connection ──────────────────
  // This runs BEFORE connection is established
  // If token is invalid, connection is rejected
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token
      if (!token) {
        return next(new Error('Authentication required'))
      }
      const decoded  = jwt.verify(token, process.env.JWT_ACCESS_SECRET)
      socket.userId  = decoded.id   // attach userId to socket
      socket.name    = decoded.name // optional
      next()
    } catch (err) {
      console.error('❌ Socket auth failed:', err.message)
      next(new Error('Invalid or expired token'))
    }
  })

  io.on('connection', (socket) => {
    console.log(`🔌 Connected  | socket: ${socket.id} | user: ${socket.userId}`)

    // Register handlers
    roomHandler(io, socket)
    signalingHandler(io, socket)
    chatHandler(io, socket)

    socket.on('disconnect', (reason) => {
      console.log(`🔌 Disconnected | socket: ${socket.id} | reason: ${reason}`)
    })

    socket.on('error', (err) => {
      console.error(`❌ Socket error | ${socket.id}:`, err.message)
    })
  })
}