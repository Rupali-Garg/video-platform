import express from 'express'
import { getChatHistory, saveMessage } from '../controllers/chatController.js'
import { protect } from '../middlewares/authMiddleware.js'

const router = express.Router()

router.use(protect)
router.get('/:roomId',  getChatHistory)
router.post('/save',    saveMessage)

export default router