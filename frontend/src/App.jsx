import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { AuthProvider } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import { RoomProvider } from './context/RoomContext'
import ProtectedRoute from './layout/ProtectedRoute'
import Navbar from './layout/Navbar'

import LoginPage         from './pages/LoginPage'
import SignupPage        from './pages/SignupPage'
import DashboardPage     from './pages/DashboardPage'
import CreateMeetingPage from './pages/CreateMeetingPage'
import JoinMeetingPage   from './pages/JoinMeetingPage'
import WaitingRoomPage   from './pages/WaitingRoomPage'
import VideoRoomPage     from './pages/VideoRoomPage'
import ProfilePage       from './pages/ProfilePage'

const Layout = ({ children, darkMode, toggleDarkMode }) => (
  <div className={darkMode ? 'dark' : ''}>
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900
      text-gray-900 dark:text-white">
      <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
      <main>{children}</main>
    </div>
  </div>
)

const App = () => {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('darkMode') === 'true'
  )

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      localStorage.setItem('darkMode', String(!prev))
      return !prev
    })
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <RoomProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/login"  element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              {/* Protected Routes with Navbar */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout darkMode={darkMode} toggleDarkMode={toggleDarkMode}>
                    <DashboardPage />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/create-meeting" element={
                <ProtectedRoute>
                  <Layout darkMode={darkMode} toggleDarkMode={toggleDarkMode}>
                    <CreateMeetingPage />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/join-meeting" element={
                <ProtectedRoute>
                  <Layout darkMode={darkMode} toggleDarkMode={toggleDarkMode}>
                    <JoinMeetingPage />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Layout darkMode={darkMode} toggleDarkMode={toggleDarkMode}>
                    <ProfilePage />
                  </Layout>
                </ProtectedRoute>
              } />

              {/* Room Routes (no Navbar — fullscreen) */}
              <Route path="/waiting/:roomId" element={
                <ProtectedRoute><WaitingRoomPage /></ProtectedRoute>
              } />
              <Route path="/room/:roomId" element={
                <ProtectedRoute><VideoRoomPage /></ProtectedRoute>
              } />

              {/* Default */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </RoomProvider>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
export default App

