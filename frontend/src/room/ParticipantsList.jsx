import Avatar from '../common/Avatar'

const ParticipantsList = ({ participants, localUser, onClose }) => (
  <div className="w-72 h-full bg-gray-900 border-l border-gray-800
    flex flex-col">
    <div className="flex items-center justify-between p-4
      border-b border-gray-800">
      <h3 className="font-semibold text-white">
        👥 Participants ({participants.length + 1})
      </h3>
      <button onClick={onClose}
        className="text-gray-400 hover:text-white transition text-xl">✕</button>
    </div>

    <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
      {/* Local User */}
      <div className="flex items-center gap-3 p-3 bg-gray-800 rounded-xl">
        <Avatar name={localUser?.name} size="sm" />
        <div className="flex-1">
          <p className="text-white text-sm font-medium">
            {localUser?.name} (You)
          </p>
        </div>
        <span className="text-xs text-green-400">Host</span>
      </div>
      {/* Remote Participants */}
      {participants.map(p => (
        <div key={p.userId}
          className="flex items-center gap-3 p-3 bg-gray-800 rounded-xl">
          <Avatar name={p.name} size="sm" />
          <div className="flex-1">
            <p className="text-white text-sm font-medium">{p.name}</p>
          </div>
          <div className="flex gap-1">
            <span title="Video">{p.isVideoOn !== false ? '📷' : '🚫'}</span>
            <span title="Audio">{p.isAudioOn !== false ? '🎤' : '🔇'}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
)
export default ParticipantsList