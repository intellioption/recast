import { createContext, useContext, useState, useEffect } from 'react'
import { jwtDecode } from 'jwt-decode'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('recast_token')
    if (token) {
      try {
        const decoded = jwtDecode(token)
        if (decoded.exp * 1000 > Date.now()) {
          setUser({ token, ...decoded })
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`
        } else {
          localStorage.removeItem('recast_token')
        }
      } catch {
        localStorage.removeItem('recast_token')
      }
    }
    setLoading(false)
  }, [])

  const login = (token) => {
    localStorage.setItem('recast_token', token)
    const decoded = jwtDecode(token)
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setUser({ token, ...decoded })
  }

  const logout = () => {
    localStorage.removeItem('recast_token')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
