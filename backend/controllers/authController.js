import User from '../models/User.js'
import jwt from 'jsonwebtoken'

// ── token helpers ──────────────────────────────────────────────
const generateAccessToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRE || '15m',
  })

const generateRefreshToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
  })

// ── POST /api/auth/signup ──────────────────────────────────────
export const signup = async (req, res) => {
  try {
    console.log('📩 Signup body:', req.body)

    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required',
      })
    }

    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered',
      })
    }

    const user = await User.create({ name, email, password })
    console.log('✅ User created:', user._id)

    const accessToken  = generateAccessToken(user._id)
    const refreshToken = generateRefreshToken(user._id)

    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge:   7 * 24 * 60 * 60 * 1000,
    })

    return res.status(201).json({
      success:     true,
      accessToken,
      user: {
        _id:   user._id,
        name:  user.name,
        email: user.email,
      },
    })

  } catch (error) {
    console.error('❌ Signup error:', error.message)
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// ── POST /api/auth/login ───────────────────────────────────────
export const login = async (req, res) => {
  try {
    console.log('📩 Login body:', req.body)

    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    const user = await User.findOne({ email }).select('+password')
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const accessToken  = generateAccessToken(user._id)
    const refreshToken = generateRefreshToken(user._id)

    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge:   7 * 24 * 60 * 60 * 1000,
    })

    return res.status(200).json({
      success:     true,
      accessToken,
      user: {
        _id:   user._id,
        name:  user.name,
        email: user.email,
      },
    })

  } catch (error) {
    console.error('❌ Login error:', error.message)
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// ── POST /api/auth/refresh-token ───────────────────────────────
export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No refresh token',
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET)

    const user = await User.findById(decoded.id).select('+refreshToken')
    if (!user || user.refreshToken !== token) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
      })
    }

    const accessToken = generateAccessToken(user._id)
    return res.json({ success: true, accessToken })

  } catch (error) {
    console.error('❌ Refresh error:', error.message)
    return res.status(401).json({
      success: false,
      message: 'Token expired or invalid',
    })
  }
}

// ── POST /api/auth/logout ──────────────────────────────────────
export const logout = async (req, res) => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { refreshToken: '' })
    }
    res.clearCookie('refreshToken')
    return res.json({ success: true, message: 'Logged out' })
  } catch (error) {
    console.error('❌ Logout error:', error.message)
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// ── GET /api/auth/me ───────────────────────────────────────────
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    return res.json({ success: true, user })
  } catch (error) {
    console.error('❌ GetMe error:', error.message)
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}