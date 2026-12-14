import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

function getStoredAuth() {
  try {
    const stored = sessionStorage.getItem('auth')

    if (!stored) {
      return { token: null, user: null }
    }

    const auth = JSON.parse(stored)

    if (!auth.token || !auth.user) {
      return { token: null, user: null }
    }

    return auth
  } catch {
    return { token: null, user: null }
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getStoredAuth)

  function login(data) {
    const newAuth = {
      token: data.token,
      user: data.user,
    }

    sessionStorage.setItem('auth', JSON.stringify(newAuth))
    setAuth(newAuth)
  }

  function logout() {
    sessionStorage.removeItem('auth')
    setAuth({ token: null, user: null })
  }

  return (
    <AuthContext.Provider
      value={{
        token: auth.token,
        user: auth.user,
        isAuthenticated: Boolean(auth.token),
        isAdmin: auth.user?.role === 'ADMIN',
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider')
  }

  return context
}