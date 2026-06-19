import mongoose from 'mongoose'

const chatMessageSchema = new mongoose.Schema({
  roomId: {
    type:     String,
    required: true,
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
  },
  senderName: {
    type: String,
  },
  message: {
    type:     String,
    required: true,
    trim:     true,
    maxlength: 1000,
  },
  timestamp: {
    type:    Date,
    default: Date.now,
  },
}, { timestamps: true })

chatMessageSchema.index({ roomId: 1, timestamp: 1 })

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema)
export default ChatMessage