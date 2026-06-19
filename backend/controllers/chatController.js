import ChatMessage from '../models/ChatMessage.js'

// GET /api/chat/:roomId
export const getChatHistory = async (req, res, next) => {
  try {
    const { roomId } = req.params
    const messages   = await ChatMessage.find({ roomId })
      .sort({ timestamp: 1 })
      .limit(100)

    res.json({ success: true, messages })
  } catch (error) {
    next(error)
  }
}

// POST /api/chat/save
export const saveMessage = async (req, res, next) => {
  try {
    const { roomId, message } = req.body

    const msg = await ChatMessage.create({
      roomId,
      senderId:   req.user._id,
      senderName: req.user.name,
      message,
    })

    res.status(201).json({ success: true, message: msg })
  } catch (error) {
    next(error)
  }
}