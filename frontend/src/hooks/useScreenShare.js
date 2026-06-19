import { useState, useRef, useCallback } from 'react'

export const useScreenShare = (localStream) => {
  const [isSharing, setIsSharing]         = useState(false)
  const [screenStream, setScreenStream]   = useState(null)
  const originalVideoTrack = useRef(null)

  const startScreenShare = useCallback(async (peerConnections) => {
    try {
      const screen = await navigator.mediaDevices.getDisplayMedia({
        video: true, audio: true
      })
      setScreenStream(screen)
      setIsSharing(true)

      // Replace video track in all peer connections
      const screenVideoTrack = screen.getVideoTracks()[0]
      originalVideoTrack.current = localStream?.getVideoTracks()[0]

      Object.values(peerConnections.current || {}).forEach(pc => {
        const sender = pc.getSenders()
          .find(s => s.track?.kind === 'video')
        sender?.replaceTrack(screenVideoTrack)
      })

      // When screen share stops via browser UI
      screenVideoTrack.onended = () => stopScreenShare(peerConnections)

      return screen
    } catch (err) {
      console.error('Screen share error:', err)
      return null
    }
  }, [localStream])

  const stopScreenShare = useCallback(async (peerConnections) => {
    screenStream?.getTracks().forEach(t => t.stop())

    // Restore original video track
    if (originalVideoTrack.current) {
      Object.values(peerConnections.current || {}).forEach(pc => {
        const sender = pc.getSenders()
          .find(s => s.track?.kind === 'video')
        sender?.replaceTrack(originalVideoTrack.current)
      })
    }

    setScreenStream(null)
    setIsSharing(false)
  }, [screenStream])

  return { isSharing, screenStream, startScreenShare, stopScreenShare }
}