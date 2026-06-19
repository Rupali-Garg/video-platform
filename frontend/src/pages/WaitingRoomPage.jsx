import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMediaStream } from '../hooks/useMediaStream'
import Button from '../common/Button'

const WaitingRoomPage = () => {
  const { roomId }  = useParams()
  const navigate    = useNavigate()
  const videoRef    = useRef(null)
  const { localStream, isVideoOn, isAudioOn,
          startStream, toggleVideo, toggleAudio, stopStream }
        = useMediaStream()

  useEffect(() => {
    startStream()
    return () => stopStream()
  }, [])

  useEffect(() => {
    if (videoRef.current && localStream) {
      videoRef.current.srcObject = localStream
    }
  }, [localStream])

  const handleJoin = () => {
    stopStream()
    navigate(`/room/${roomId}`)
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center
      justify-center p-4">
      <div className="card max-w-2xl w-full">
        <h2 className="text-2xl font-bold text-center mb-2">
          Ready to join?
        </h2>
        <p className="text-gray-500 text-center mb-6">
          Room: <span className="font-mono text-primary-600">{roomId}</span>
        </p>

        {/* Video Preview */}
        <div className="relative bg-black rounded-2xl overflow-hidden
          aspect-video mb-6">
          <video ref={videoRef} autoPlay muted playsInline
            className="w-full h-full object-cover" />
          {!isVideoOn && (
            <div className="absolute inset-0 flex items-center justify-center
              bg-gray-900 text-white text-5xl">
              📷
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-4 mb-6">
          <button onClick={toggleVideo}
            className={`p-4 rounded-full text-xl transition-all
              ${isVideoOn
                ? 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300'
                : 'bg-red-600 text-white hover:bg-red-700'}`}>
            {isVideoOn ? '📷' : '🚫'}
          </button>
          <button onClick={toggleAudio}
            className={`p-4 rounded-full text-xl transition-all
              ${isAudioOn
                ? 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300'
                : 'bg-red-600 text-white hover:bg-red-700'}`}>
            {isAudioOn ? '🎤' : '🔇'}
          </button>
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" fullWidth
            onClick={() => navigate('/dashboard')}>
            Cancel
          </Button>
          <Button fullWidth onClick={handleJoin}>
            🚀 Join Now
          </Button>
        </div>
      </div>
    </div>
  )
}
export default WaitingRoomPage