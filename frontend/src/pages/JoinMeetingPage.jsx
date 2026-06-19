import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Input from '../common/Input'
import Button from '../common/Button'

const JoinMeetingPage = () => {
  const navigate         = useNavigate()
  const [roomId, setRoomId] = useState('')
  const [error,  setError]  = useState('')

  const handleJoin = (e) => {
    e.preventDefault()
    if (!roomId.trim()) {
      setError('Please enter a Room ID')
      return
    }
    navigate(`/waiting/${roomId.trim()}`)
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="card">
        <h2 className="text-2xl font-bold mb-2">Join Meeting</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Enter the Room ID shared with you
        </p>
        <form onSubmit={handleJoin} className="flex flex-col gap-4">
          <Input
            label="Room ID" name="roomId" value={roomId}
            onChange={e => { setRoomId(e.target.value); setError('') }}
            placeholder="e.g. abc-xyz-123" error={error}
          />
          <Button type="submit" fullWidth>
            🔗 Join Room
          </Button>
          <Button type="button" variant="ghost" fullWidth
            onClick={() => navigate('/dashboard')}>
            Back
          </Button>
        </form>
      </div>
    </div>
  )
}
export default JoinMeetingPage