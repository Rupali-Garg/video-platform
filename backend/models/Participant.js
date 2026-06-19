import mongoose from 'mongoose'

const participantSchema = new mongoose.Schema({
  meetingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'Meeting',
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
  },
  role: {
    type:    String,
    enum:    ['host', 'participant'],
    default: 'participant',
  },
  joinedAt: {
    type:    Date,
    default: Date.now,
  },
  leftAt: {
    type: Date,
  },
}, { timestamps: true })

const Participant = mongoose.model('Participant', participantSchema)
export default Participant