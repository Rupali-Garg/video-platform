import { useState, useEffect, useRef, useCallback } from 'react'

export const useMediaStream = () => {
  const [localStream, setLocalStream]   = useState(null)
  const [isVideoOn,   setIsVideoOn]     = useState(true)
  const [isAudioOn,   setIsAudioOn]     = useState(true)
  const [error,       setError]         = useState(null)
  const streamRef = useRef(null)

  const startStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' },
        audio: { echoCancellation: true, noiseSuppression: true },
      })
      streamRef.current = stream
      setLocalStream(stream)
      return stream
    } catch (err) {
      setError(err.message)
      return null
    }
  }, [])

  const toggleVideo = useCallback(() => {
    if (!streamRef.current) return
    const videoTrack = streamRef.current.getVideoTracks()[0]
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled
      setIsVideoOn(videoTrack.enabled)
    }
  }, [])

  const toggleAudio = useCallback(() => {
    if (!streamRef.current) return
    const audioTrack = streamRef.current.getAudioTracks()[0]
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled
      setIsAudioOn(audioTrack.enabled)
    }
  }, [])

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    setLocalStream(null)
  }, [])

  useEffect(() => () => stopStream(), [stopStream])

  return { localStream, isVideoOn, isAudioOn, error,
           startStream, toggleVideo, toggleAudio, stopStream }
}