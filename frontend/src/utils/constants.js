export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
export const SOCKET_URL  = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

export const TOKEN_KEY   = 'accessToken'
export const USER_KEY    = 'user'

export const SOCKET_EVENTS = {
  // Room
  CREATE_ROOM       : 'create-room',
  JOIN_ROOM         : 'join-room',
  LEAVE_ROOM        : 'leave-room',
  ROOM_CREATED      : 'room-created',
  USER_JOINED       : 'user-joined',
  USER_LEFT         : 'user-left',
  EXISTING_USERS    : 'existing-users',
  // WebRTC
  VIDEO_OFFER       : 'video-offer',
  VIDEO_ANSWER      : 'video-answer',
  ICE_CANDIDATE     : 'ice-candidate',
  // Chat
  SEND_MESSAGE      : 'send-message',
  RECEIVE_MESSAGE   : 'receive-message',
  // Media state
  TOGGLE_VIDEO      : 'toggle-video',
  TOGGLE_AUDIO      : 'toggle-audio',
  USER_VIDEO_TOGGLE : 'user-video-toggle',
  USER_AUDIO_TOGGLE : 'user-audio-toggle',
}