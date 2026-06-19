import User from '../models/User.js'
import ApiError from '../utils/ApiError.js'

// GET /api/users/profile
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
    res.json({ success: true, user })
  } catch (error) {
    next(error)
  }
}

// PUT /api/users/profile
export const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name },
      { new: true, runValidators: true }
    )

    res.json({ success: true, user })
  } catch (error) {
    next(error)
  }
}