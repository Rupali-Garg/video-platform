import mongoose from 'mongoose'

const meetingSchema = new mongoose.Schema({
  roomId: {
    type:     String,
    required: true,
  },
  title: {
    type:    String,
    default: 'Untitled Meeting',
    trim:    true,
  },
  hostId: {
    type:     mongoose.Schema.Types.ObjectId,
    ref:      'User',
    required: true,
  },
  isActive: {
    type:    Boolean,
    default: true,
  },
  startedAt: {
    type:    Date,
    default: Date.now,
  },
  endedAt: {
    type: Date,
  },
}, { timestamps: true })

// Index for fast lookup by roomId
meetingSchema.index({ roomId: 1 })
meetingSchema.index({ hostId: 1 })

const Meeting = mongoose.model('Meeting', meetingSchema)
export default Meeting