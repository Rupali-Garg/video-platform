import { useState, useCallback, useEffect } from 'react'
import { SOCKET_EVENTS } from '../utils/constants'

export const useChat = (socket, roomId) => {
  const [messages, setMessages] = useState([])

  useEffect(() => {
    if (!socket) return

    socket.on(SOCKET_EVENTS.RECEIVE_MESSAGE, (message) => {
      setMessages(prev => [...prev, message])
    })

    return () => socket.off(SOCKET_EVENTS.RECEIVE_MESSAGE)
  }, [socket])

  const sendMessage = useCallback((text, sender) => {
    if (!text.trim() || !socket) return
    const message = {
      id:        Date.now(),
      text:      text.trim(),
      sender,
      roomId,
      timestamp: new Date().toISOString(),
    }
    socket.emit(SOCKET_EVENTS.SEND_MESSAGE, message)
    setMessages(prev => [...prev, { ...message, isOwn: true }])
  }, [socket, roomId])

  return { messages, sendMessage }
}