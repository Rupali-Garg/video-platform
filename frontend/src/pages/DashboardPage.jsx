import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { meetingService } from '../services/meetingService'
import Button from '../common/Button'
import Loader from '../common/Loader'
import { formatDate } from '../utils/helpers'

const DashboardPage = () => {
  const { user }        = useAuth()
  const navigate        = useNavigate()
  const [history, setHistory]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [joinId,  setJoinId]    = useState('')

  useEffect(() => {
    meetingService.getHistory()
      .then(res => setHistory(res.data.meetings))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleQuickJoin = (e) => {
    e.preventDefault()
    if (joinId.trim()) navigate(`/room/${joinId.trim()}`)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-600 to-blue-500
        rounded-2xl p-8 text-white mb-8">
        <h1 className="text-3xl font-bold mb-1">
          Welcome back, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="opacity-90">Ready to connect with your team?</p>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card hover:shadow-lg transition-shadow">
          <div className="text-4xl mb-3">🎥</div>
          <h3 className="text-xl font-bold mb-2">New Meeting</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
            Start an instant video conference
          </p>
          <Button onClick={() => navigate('/create-meeting')} fullWidth>
            Start Meeting
          </Button>
        </div>

        <div className="card hover:shadow-lg transition-shadow">
          <div className="text-4xl mb-3">🔗</div>
          <h3 className="text-xl font-bold mb-2">Join Meeting</h3>
          <form onSubmit={handleQuickJoin} className="flex flex-col gap-3">
            <input
              value={joinId}
              onChange={e => setJoinId(e.target.value)}
              placeholder="Enter Room ID"
              className="input-field"
            />
            <Button type="submit" variant="secondary" fullWidth>
              Join
            </Button>
          </form>
        </div>
      </div>

      {/* Meeting History */}
      <div className="card">
        <h3 className="text-lg font-bold mb-4">Recent Meetings</h3>
        {loading ? (
          <Loader text="Loading history..." />
        ) : history.length === 0 ? (
          <p className="text-gray-400 text-center py-8">
            No meetings yet. Start your first one! 🚀
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {history.map(m => (
              <div key={m._id}
                className="flex items-center justify-between p-4
                  bg-gray-50 dark:bg-dark-900 rounded-xl">
                <div>
                  <p className="font-semibold">{m.title || 'Untitled Meeting'}</p>
                  <p className="text-sm text-gray-500">
                    {formatDate(m.startedAt)} · Room: {m.roomId}
                  </p>
                </div>
                <Button size="sm" variant="ghost"
                  onClick={() => navigate(`/room/${m.roomId}`)}>
                  Rejoin
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
export default DashboardPage


