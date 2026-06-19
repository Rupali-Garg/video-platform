import express from 'express'
import {
  createMeeting, joinMeeting,
  endMeeting, getMeetingHistory, getRoomInfo
} from '../controllers/meetingController.js'
import { protect }     from '../middlewares/authMiddleware.js'
import { apiLimiter }  from '../middlewares/rateLimiter.js'

const router = express.Router()

router.use(protect)    // all meeting routes require login
router.use(apiLimiter)

router.post('/create',       createMeeting)
router.post('/join/:roomId', joinMeeting)
router.patch('/end/:roomId', endMeeting)
router.get('/history',       getMeetingHistory)
router.get('/room/:roomId',  getRoomInfo)

export default router