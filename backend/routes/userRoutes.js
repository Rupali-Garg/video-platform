import express from 'express'
import { getProfile, updateProfile } from '../controllers/userController.js'
import { protect } from '../middlewares/authMiddleware.js'

const router = express.Router()

router.use(protect)
router.get('/profile',  getProfile)
router.put('/profile',  updateProfile)

export default router