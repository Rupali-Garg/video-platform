import VideoTile from './VideoTile'

const VideoGrid = ({ localStream, remoteStreams, participants,
                     localUser, isVideoOn, isAudioOn }) => {
  const totalCount = 1 + Object.keys(remoteStreams).length

  const gridClass = totalCount === 1
    ? 'grid-cols-1'
    : totalCount === 2
    ? 'grid-cols-2'
    : totalCount <= 4
    ? 'grid-cols-2'
    : 'grid-cols-3'

  return (
    <div className={`grid ${gridClass} gap-3 h-full p-3`}>
      {/* Local Video */}
      <VideoTile
        stream={localStream}
        name={localUser?.name}
        isLocal={true}
        isVideoOn={isVideoOn}
        isAudioOn={isAudioOn}
      />
      {/* Remote Videos */}
      {Object.entries(remoteStreams).map(([userId, stream]) => {
        const participant = participants.find(p => p.userId === userId)
        return (
          <VideoTile
            key={userId}
            stream={stream}
            name={participant?.name || 'Participant'}
            isVideoOn={participant?.isVideoOn ?? true}
            isAudioOn={participant?.isAudioOn ?? true}
          />
        )
      })}
    </div>
  )
}
export default VideoGrid