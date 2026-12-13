export type StoredUser = {
  username: string
  salt: string
  passcodeHash: string
  name?: string
  email?: string
}

export type UserDetails = {
  username: string
  name: string
  email: string
}

export type AuthUser = {
  username: string
}

export type AuthContextType = {
  user: AuthUser | null
  isAuthenticated: boolean
  login: (username: string, passcode: string) => Promise<void>
  register: (username: string, passcode: string) => Promise<void>
  resetPasscode: (username: string, newPasscode: string) => Promise<void>
  logout: () => void
}