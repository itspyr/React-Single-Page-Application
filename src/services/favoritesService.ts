import type { FavoritePlanet } from '../components/FavoritesList'

const FAVORITES_KEY = 'favoritePlanets'

//Map of users based on usernameto an array containing their favorite planets.
type FavoritesByUser = Record<string, FavoritePlanet[]>

function readAll(): FavoritesByUser {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '{}') as FavoritesByUser
  } catch {
    return {}
  }
}

function saveAll(all: FavoritesByUser): void {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(all))
}

const keyFor = (username: string) => username.trim().toLowerCase()

export function getFavorites(username: string): FavoritePlanet[] {
  return readAll()[keyFor(username)] ?? []
}

/*export function addFavorite(planet: FavoritePlanet) {
  const favorites = getFavorites()
  if (!favorites.some((fav) => fav.id === planet.id)) {
    favorites.push(planet)
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
  }
}*/

// Returns true if the planet is added as a favorite, and false if it was removed
export function addFavorite(username: string, planet: FavoritePlanet): boolean {
  const all = readAll()
  const list = all[keyFor(username)] ?? []
  const alreadyFavorite = list.some((p) => p.id === planet.id)

  all[keyFor(username)] = alreadyFavorite
    ? list.filter((p) => p.id !== planet.id) // already there: take it out
    : [...list, planet]                       // not there yet: add it
  saveAll(all)
  return !alreadyFavorite
}

export function removeFavorite(username: string, planetId: string): void {
  const all = readAll()
  all[keyFor(username)] = (all[keyFor(username)] ?? []).filter((p) => p.id !== planetId)
  saveAll(all)
}

// Moves a user's favorites over when they change their username.
export function renameFavoritesUser(oldUsername: string, newUsername: string): void {
  const oldKey = keyFor(oldUsername)
  const newKey = keyFor(newUsername)
  if (oldKey === newKey) return // only the capitalization changed, same key
  const all = readAll()
  if (!all[oldKey]) return
  all[newKey] = all[oldKey]
  delete all[oldKey]
  saveAll(all)
}

// Removes all of a user's favorites (used when the account is deleted).
export function clearFavorites(username: string): void {
  const all = readAll()
  delete all[keyFor(username)]
  saveAll(all)
}
