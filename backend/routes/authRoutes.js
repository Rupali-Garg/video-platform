import express from 'express'
import { body } from 'express-validator'
import {
  signup,
  login,
  logout,
  refreshToken,
  getMe
} from '../controllers/authController.js'
import { protect }         from '../middlewares/authMiddleware.js'
import { validateRequest } from '../middlewares/validateRequest.js'

const router = express.Router()

// Signup
router.post(
  '/signup',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
  ],
  validateRequest,
  signup
)

// Login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  validateRequest,
  login
)

router.post('/logout',        protect, logout)
router.post('/refresh-token', refreshToken)
router.get('/me',             protect, getMe)

export default router