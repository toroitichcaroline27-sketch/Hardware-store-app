import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

const AuthContext = createContext(null)

// A JWT is three base64 parts; the middle one holds the expiry time (exp).
// This only decides what the UI shows. The API's JwtAuthGuard is the real check.
function isExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()
  } catch {
    return true // not a readable token: treat as logged out
  }
}

function loadSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token || isExpired(token)) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      return { token: null, user: null }
    }
    return { token, user: JSON.parse(localStorage.getItem(USER_KEY)) }
  } catch {
    return { token: null, user: null }
  }
}

// eslint-disable-next-line react-refresh/only-export-components
export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession)

  // Save the JWT (and basic user info) in localStorage and in React state.
  const login = useCallback((token, user) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    setSession({ token, user })
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setSession({ token: null, user: null })
  }, [])

  const value = useMemo(
    () => ({ token: session.token, user: session.user, login, logout }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
