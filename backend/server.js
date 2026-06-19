import express from 'express'
import http from 'http'
import { Server } from 'socket.io'
import mongoose from 'mongoose'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'

import authRoutes    from './routes/authRoutes.js'
import meetingRoutes from './routes/meetingRoutes.js'
import userRoutes    from './routes/userRoutes.js'
import chatRoutes    from './routes/chatRoutes.js'
import { errorHandler } from './middlewares/errorMiddleware.js'
import { initSocket }   from './socket/socketHandler.js'

dotenv.config()

const app    = express()
const server = http.createServer(app)

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin:      process.env.CLIENT_URL || 'http://localhost:3000',
    methods:     ['GET', 'POST'],
    credentials: true,
  }
})

// Middlewares
app.use(helmet())
app.use(cors({
  origin:      process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}))
app.use(express.json())
app.use(cookieParser())

// Routes
app.use('/api/auth',     authRoutes)
app.use('/api/meetings', meetingRoutes)
app.use('/api/users',    userRoutes)
app.use('/api/chat',     chatRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' })
})

// Error handler (must be last)
app.use(errorHandler)

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected')
    server.listen(process.env.PORT || 5000, () => {
      console.log(`✅ Server running on port ${process.env.PORT || 5000}`)
    })
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message)
    process.exit(1)
  })

// Init Socket.io
initSocket(io)

export { io }