import type { AuthUser, StoredUser, UserDetails } from '../types/auth'
import { clearFavorites, renameFavoritesUser } from './favoritesService'

const USERS_KEY = 'planetdex_users'
const SESSION_KEY = 'planetdex_session'

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
}
// hashing
function createSalt(): string {
  // A fresh random salt keeps identical passcodes from producing the same hash.
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return toHex(bytes)
}

async function hashPasscode(passcode: string, salt: string): Promise<string> {
  // Salt before hashing so the same passcode differs across accounts.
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
  // Hash the entered passcode with the account salt before comparing it.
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
  // Replacing both the salt and hash invalidates the previous passcode.
  const normalized = username.trim().toLowerCase()
  const users = getStoredUsers()
  const index = users.findIndex((u) => u.username.toLowerCase() === normalized)

  if (index === -1) {
    throw new Error('No account found with that username.')
  }

  const salt = createSalt()
  const passcodeHash = await hashPasscode(newPasscode, salt)

  users[index] = {
    ...users[index],
    salt,
    passcodeHash,
  }

  saveUsers(users)
}

function findUserIndex(users: StoredUser[], username: string): number {
  const normalized = username.trim().toLowerCase()
  return users.findIndex((u) => u.username.toLowerCase() === normalized)
}

export function getUserDetails(username: string): UserDetails | null {
  const users = getStoredUsers()
  const user = users[findUserIndex(users, username)]
  if (!user) return null
  return {
    username: user.username,
    name: user.name ?? user.username,
    email: user.email ?? '',
  }
}

export function updateUserDetails(currentUsername: string, details: UserDetails): AuthUser {
  // Update the stored account and refresh the session when the username changes.
  const users = getStoredUsers()
  const index = findUserIndex(users, currentUsername)
  if (index === -1) {
    throw new Error('No account found with that username.')
  }

  const newUsername = details.username.trim()
  const taken = users.some(
      (u, i) => i !== index && u.username.toLowerCase() === newUsername.toLowerCase()
  )
  if (taken) {
    throw new Error('That username is already taken.')
  }

  users[index] = {
    ...users[index],
    username: newUsername,
    name: details.name.trim(),
    email: details.email.trim(),
  }
  saveUsers(users)
  renameFavoritesUser(currentUsername, newUsername) // favorites follow the new username
  return saveSession(newUsername)
}

export async function changeUserPasscode(
    username: string,
    currentPasscode: string,
    newPasscode: string
): Promise<void> {
  // Verify the current passcode before replacing it with a newly salted hash.
  const users = getStoredUsers()
  const index = findUserIndex(users, username)
  if (index === -1) {
    throw new Error('No account found with that username.')
  }

  const currentHash = await hashPasscode(currentPasscode, users[index].salt)
  if (currentHash !== users[index].passcodeHash) {
    throw new Error('Your current password is incorrect.')
  }

  const salt = createSalt()
  const passcodeHash = await hashPasscode(newPasscode, salt)
  users[index] = { ...users[index], salt, passcodeHash }
  saveUsers(users)
}

export function deleteUser(username: string): void {
  const users = getStoredUsers()
  const index = findUserIndex(users, username)
  if (index === -1) {
    throw new Error('No account found with that username.')
  }
  saveUsers(users.filter((_, i) => i !== index))
  clearFavorites(username)
  logoutUser()
}

export function logoutUser(): void {
  localStorage.removeItem(SESSION_KEY)
}