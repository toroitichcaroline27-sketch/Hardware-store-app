import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Renders no UI of its own: either the protected page (children) or a redirect.
// This is a convenience for users. The API's JwtAuthGuard is the real protection.
function ProtectedRoute({ children }) {
  const { token } = useAuth()
  const location = useLocation()

  if (!token) {
    // Remember where the user was heading, so login can send them back.
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export default ProtectedRoute
