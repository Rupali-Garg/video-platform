import api from './api'

export const meetingService = {
  create:     (data)   => api.post('/meetings/create', data),
  join:       (roomId) => api.post(`/meetings/join/${roomId}`),
  end:        (roomId) => api.patch(`/meetings/end/${roomId}`),
  getHistory: ()       => api.get('/meetings/history'),
  getRoom:    (roomId) => api.get(`/meetings/room/${roomId}`),
}