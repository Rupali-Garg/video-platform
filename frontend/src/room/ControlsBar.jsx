import Button from '../common/Button'

const ControlBtn = ({ onClick, active, danger, icon, label }) => (
  <button
    onClick={onClick}
    title={label}
    className={`flex flex-col items-center gap-1 px-4 py-2.5
      rounded-xl text-sm font-medium transition-all duration-200
      ${
        danger
          ? 'bg-red-600 hover:bg-red-700 text-white'
          : active
          ? 'bg-gray-700 hover:bg-gray-600 text-white'
          : 'bg-red-900/70 hover:bg-red-900 text-red-400'
      }`}
  >
    <span className="text-xl">{icon}</span>
    <span className="text-xs hidden sm:block">{label}</span>
  </button>
)

const ControlsBar = ({
  isVideoOn,
  isAudioOn,
  isSharing,
  onToggleVideo,
  onToggleAudio,
  onShareScreen,
  onStopShare,
  onLeave,
  onToggleChat,
  onToggleParticipants,
  participantCount
}) => {
  return (
    <div className="h-20 bg-gray-900 border-t border-gray-800 flex items-center justify-center gap-3 px-4">
      <ControlBtn
        onClick={onToggleAudio}
        active={isAudioOn}
        icon={isAudioOn ? '🎤' : '🔇'}
        label={isAudioOn ? 'Mute' : 'Unmute'}
      />

      <ControlBtn
        onClick={onToggleVideo}
        active={isVideoOn}
        icon={isVideoOn ? '📷' : '🚫'}
        label={isVideoOn ? 'Stop Video' : 'Start Video'}
      />

      <ControlBtn
        onClick={isSharing ? onStopShare : onShareScreen}
        active={!isSharing}
        icon="🖥️"
        label={isSharing ? 'Stop Share' : 'Share Screen'}
      />

      <ControlBtn
        onClick={onToggleChat}
        active={true}
        icon="💬"
        label="Chat"
      />

      <ControlBtn
        onClick={onToggleParticipants}
        active={true}
        icon={`👥 ${participantCount}`}
        label="Participants"
      />

      <ControlBtn
        onClick={onLeave}
        danger={true}
        icon="📞"
        label="Leave"
      />
    </div>
  )
}

export default ControlsBar