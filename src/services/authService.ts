import type { AuthUser, StoredUser } from '../types/auth'

const USERS_KEY = 'planetdex_users'
const SESSION_KEY = 'planetdex_session'

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function createSalt(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return toHex(bytes)
}

async function hashPasscode(passcode: string, salt: string): Promise<string> {
  if (!window.crypto?.subtle) {
    throw new Error('Secure hashing requires localhost or HTTPS.')
  }
  const encoded = new TextEncoder().encode(`${salt}:${passcode}`)
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded)
  return toHex(new Uint8Array(hashBuffer))
}

function getStoredUsers(): StoredUser[] {
  const raw = localStorage.getItem(USERS_KEY)
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : []
  } catch {
    return []
  }
}

function saveUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function saveSession(username: string): AuthUser {
  const sessionUser: AuthUser = { username }
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser))
  return sessionUser
}

export function getSessionUser(): AuthUser | null {
  const raw = localStorage.getItem(SESSION_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as Partial<AuthUser>
    if (!parsed.username) {
      localStorage.removeItem(SESSION_KEY)
      return null
    }
    return { username: parsed.username }
  } catch {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
}

export async function loginUser(username: string, passcode: string): Promise<AuthUser> {
  const normalized = username.trim().toLowerCase()
  const users = getStoredUsers()
  const match = users.find((u) => u.username.toLowerCase() === normalized)

  if (!match || !match.salt || !match.passcodeHash) {
    throw new Error('Invalid username or passcode.')
  }

  const enteredHash = await hashPasscode(passcode, match.salt)
  if (enteredHash !== match.passcodeHash) {
    throw new Error('Invalid username or passcode.')
  }

  return saveSession(match.username)
}

export async function registerUser(username: string, passcode: string): Promise<AuthUser> {
  const trimmed = username.trim()
  const users = getStoredUsers()

  const alreadyExists = users.some(
    (u) => u.username.toLowerCase() === trimmed.toLowerCase()
  )
  if (alreadyExists) {
    throw new Error('That username is already taken.')
  }

  const salt = createSalt()
  const passcodeHash = await hashPasscode(passcode, salt)
  const newUser: StoredUser = {
    username: trimmed,
    salt,
    passcodeHash,
  }

  saveUsers([...users, newUser])
  return saveSession(trimmed)
}

export async function resetUserPasscode(
  username: string,
  newPasscode: string
): Promise<void> {
  const normalized = username.trim().toLowerCase()
  const users = getStoredUsers()
  const index = users.findIndex((u) => u.username.toLowerCase() === normalized)

  if (index === -1) {
    throw new Error('No account found with that username.')
  }

  const salt = createSalt()
  const passcodeHash = await hashPasscode(newPasscode, salt)

  users[index] = {
    username: users[index].username,
    salt,
    passcodeHash,
  }

  saveUsers(users)
}

export function logoutUser(): void {
  localStorage.removeItem(SESSION_KEY)
}
