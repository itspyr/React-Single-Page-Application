import { useState, type ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import {
  getSessionUser,
  loginUser,
  logoutUser,
  registerUser,
  resetUserPasscode,
} from '../services/authService'
import type { AuthUser } from '../types/auth'

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(() => getSessionUser())

  async function login(username: string, passcode: string) {
    const loggedInUser = await loginUser(username, passcode)
    setUser(loggedInUser)
  }

  async function register(username: string, passcode: string) {
    const createdUser = await registerUser(username, passcode)
    setUser(createdUser)
  }

  async function resetPasscode(username: string, newPasscode: string) {
    await resetUserPasscode(username, newPasscode)
  }

  function logout() {
    logoutUser()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        login,
        register,
        resetPasscode,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
