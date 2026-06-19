import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Avatar from '../common/Avatar'
import { useState } from 'react'

const Navbar = ({ darkMode, toggleDarkMode }) => {
  const { user, logout } = useAuth()
  const navigate         = useNavigate()
  const [open, setOpen]  = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="h-16 bg-white dark:bg-dark-800 border-b
      border-gray-200 dark:border-gray-700 flex items-center
      justify-between px-6 sticky top-0 z-40 shadow-sm">

      <Link to="/dashboard"
        className="text-xl font-bold text-primary-600">
        📹 VidConnect
      </Link>

      <div className="flex items-center gap-4">
        {/* Dark Mode Toggle */}
        <button onClick={toggleDarkMode}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
          {darkMode ? '☀️' : '🌙'}
        </button>

        {/* User Menu */}
        <div className="relative">
          <button onClick={() => setOpen(!open)}
            className="flex items-center gap-2">
            <Avatar name={user?.name} size="sm" />
            <span className="text-sm font-medium hidden md:block">
              {user?.name}
            </span>
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-48 card py-2 z-50">
              <Link to="/profile"
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm hover:bg-gray-50
                  dark:hover:bg-gray-700 transition">
                👤 Profile
              </Link>
              <button onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm
                  text-red-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
export default Navbar