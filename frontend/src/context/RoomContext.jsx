import { createContext, useContext, useState, useCallback } from 'react'

const RoomContext = createContext(null)

export const RoomProvider = ({ children }) => {
  const [roomId,       setRoomId]       = useState(null)
  const [participants, setParticipants] = useState([])
  const [messages,     setMessages]     = useState([])
  const [isVideoOn,    setIsVideoOn]    = useState(true)
  const [isAudioOn,    setIsAudioOn]    = useState(true)
  const [isSharingScreen, setIsSharingScreen] = useState(false)

  const addParticipant = useCallback((participant) => {
    setParticipants(prev => {
      if (prev.find(p => p.userId === participant.userId)) return prev
      return [...prev, participant]
    })
  }, [])

  const removeParticipant = useCallback((userId) => {
    setParticipants(prev => prev.filter(p => p.userId !== userId))
  }, [])

  const addMessage = useCallback((message) => {
    setMessages(prev => [...prev, message])
  }, [])

  const resetRoom = useCallback(() => {
    setRoomId(null)
    setParticipants([])
    setMessages([])
    setIsVideoOn(true)
    setIsAudioOn(true)
    setIsSharingScreen(false)
  }, [])

  return (
    <RoomContext.Provider value={{
      roomId, setRoomId,
      participants, addParticipant, removeParticipant,
      messages, addMessage,
      isVideoOn, setIsVideoOn,
      isAudioOn, setIsAudioOn,
      isSharingScreen, setIsSharingScreen,
      resetRoom,
    }}>
      {children}
    </RoomContext.Provider>
  )
}

export const useRoom = () => useContext(RoomContext)