import { useEffect, useRef } from 'react'
import Avatar from '../common/Avatar'

const VideoTile = ({
  stream, name, isLocal = false,
  isVideoOn = true, isAudioOn = true, isSpeaking = false
}) => {
  const videoRef = useRef(null)

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  return (
    <div className={`relative bg-gray-900 rounded-2xl overflow-hidden
      aspect-video flex items-center justify-center
      ${isSpeaking ? 'ring-2 ring-green-500' : ''}`}>

      {/* Video Element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal}
        className={`w-full h-full object-cover
          ${!isVideoOn ? 'hidden' : ''}`}
      />

      {/* Avatar when video is off */}
      {!isVideoOn && (
        <div className="absolute inset-0 flex items-center
          justify-center bg-gray-800">
          <Avatar name={name} size="lg" />
        </div>
      )}

      {/* Name Tag */}
      <div className="absolute bottom-3 left-3 bg-black/60
        text-white text-sm px-3 py-1 rounded-full backdrop-blur-sm">
        {isLocal ? `${name} (You)` : name}
      </div>

      {/* Mute Indicator */}
      {!isAudioOn && (
        <div className="absolute top-3 right-3 bg-red-600
          text-white text-xs px-2 py-1 rounded-full">
          🔇
        </div>
      )}
    </div>
  )
}
export default VideoTile