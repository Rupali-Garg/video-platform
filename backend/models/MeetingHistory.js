import mongoose from 'mongoose'

const meetingHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
  },
  meetingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'Meeting',
  },
  duration: {
    type:    Number,   // in seconds
    default: 0,
  },
  date: {
    type:    Date,
    default: Date.now,
  },
}, { timestamps: true })

meetingHistorySchema.index({ userId: 1, date: -1 })

const MeetingHistory = mongoose.model('MeetingHistory', meetingHistorySchema)
export default MeetingHistory