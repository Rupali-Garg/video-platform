import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import ApiError from '../utils/ApiError.js'

export const protect = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new ApiError(401, 'Not authorized. No token.'))
    }

    const token = authHeader.split(' ')[1]

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET)

    // Get user from DB (without password)
    const user = await User.findById(decoded.id).select('-password')
    if (!user) {
      return next(new ApiError(401, 'User not found'))
    }

    req.user = user
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Token expired'))
    }
    return next(new ApiError(401, 'Not authorized'))
  }
}