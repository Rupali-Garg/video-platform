import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { meetingService } from '../services/meetingService'
import Input from '../common/Input'
import Button from '../common/Button'
import { copyToClipboard } from '../utils/helpers'

const CreateMeetingPage = () => {
  const navigate = useNavigate()
  const [title,   setTitle]   = useState('')
  const [loading, setLoading] = useState(false)
  const [created, setCreated] = useState(null)
  const [copied,  setCopied]  = useState(false)

  const handleCreate = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await meetingService.create({ title })
      setCreated(res.data.meeting)
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create meeting')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    const success = await copyToClipboard(created.roomId)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (created) return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="card text-center">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold mb-2">Meeting Created!</h2>
        <p className="text-gray-500 mb-6">Share this Room ID with participants</p>

        <div className="bg-gray-100 dark:bg-dark-900 rounded-xl p-4 mb-4 font-mono text-xl
          font-bold text-primary-600 tracking-widest">
          {created.roomId}
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={handleCopy}>
            {copied ? '✅ Copied!' : '📋 Copy ID'}
          </Button>
          <Button fullWidth onClick={() => navigate(`/room/${created.roomId}`)}>
            🚀 Start Meeting
          </Button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="card">
        <h2 className="text-2xl font-bold mb-2">Create Meeting</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Set up your video conference room
        </p>
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input
            label="Meeting Title" name="title" value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Team Standup, Interview, etc."
          />
          <Button type="submit" fullWidth disabled={loading}>
            {loading ? 'Creating...' : '🎥 Create Meeting Room'}
          </Button>
          <Button type="button" variant="ghost" fullWidth
            onClick={() => navigate('/dashboard')}>
            Cancel
          </Button>
        </form>
      </div>
    </div>
  )
}
export default CreateMeetingPage