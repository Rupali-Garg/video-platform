import Meeting        from '../models/Meeting.js'
import Participant    from '../models/Participant.js'
import MeetingHistory from '../models/MeetingHistory.js'
import ApiError       from '../utils/ApiError.js'
import { generateRoomId } from '../utils/generateRoomId.js'

// POST /api/meetings/create
export const createMeeting = async (req, res, next) => {
  try {
    const { title } = req.body
    const roomId    = generateRoomId()

    const meeting = await Meeting.create({
      roomId,
      title: title || 'Untitled Meeting',
      hostId: req.user._id,
    })

    // Add host as participant
    await Participant.create({
      meetingId: meeting._id,
      userId:    req.user._id,
      role:      'host',
    })

    res.status(201).json({ success: true, meeting })
  } catch (error) {
    next(error)
  }
}

// POST /api/meetings/join/:roomId
export const joinMeeting = async (req, res, next) => {
  try {
    const { roomId } = req.params
    const meeting    = await Meeting.findOne({ roomId })

    if (!meeting) {
      return next(new ApiError(404, 'Meeting not found'))
    }
    if (!meeting.isActive) {
      return next(new ApiError(400, 'Meeting has ended'))
    }

    // Add participant if not already in
    const existing = await Participant.findOne({
      meetingId: meeting._id,
      userId:    req.user._id,
    })

    if (!existing) {
      await Participant.create({
        meetingId: meeting._id,
        userId:    req.user._id,
        role:      'participant',
      })
    }

    res.json({ success: true, meeting })
  } catch (error) {
    next(error)
  }
}

// PATCH /api/meetings/end/:roomId
export const endMeeting = async (req, res, next) => {
  try {
    const { roomId } = req.params
    const meeting    = await Meeting.findOne({ roomId })

    if (!meeting) {
      return next(new ApiError(404, 'Meeting not found'))
    }
    if (meeting.hostId.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'Only the host can end the meeting'))
    }

    meeting.isActive = false
    meeting.endedAt  = new Date()
    await meeting.save()

    res.json({ success: true, message: 'Meeting ended' })
  } catch (error) {
    next(error)
  }
}

// GET /api/meetings/history
export const getMeetingHistory = async (req, res, next) => {
  try {
    // Find all meetings where user was host
    const meetings = await Meeting.find({ hostId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)

    res.json({ success: true, meetings })
  } catch (error) {
    next(error)
  }
}

// GET /api/meetings/room/:roomId
export const getRoomInfo = async (req, res, next) => {
  try {
    const { roomId } = req.params
    const meeting    = await Meeting.findOne({ roomId })
      .populate('hostId', 'name email')

    if (!meeting) {
      return next(new ApiError(404, 'Room not found'))
    }

    res.json({ success: true, meeting })
  } catch (error) {
    next(error)
  }
}