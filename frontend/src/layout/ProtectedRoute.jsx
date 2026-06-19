import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Loader from '../common/Loader'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader size="lg" text="Authenticating..." />
    </div>
  )

  return user ? children : <Navigate to="/login" replace />
}
export default ProtectedRoute