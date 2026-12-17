import axios from 'axios'
import type { Planet } from '../types/planet'
import { matchPlanets } from '../utils/planetFormat'

const PLANETS_URL = 'https://api.api-ninjas.com/v1/planets'
export const PAGE_SIZE = 30 // the API never sends more than 30 per call

export type PlanetFilters = {
    min_temperature?: number
    max_temperature?: number
    max_distance_light_year?: number
    min_mass?: number
    max_mass?: number
}


export async function getPlanetsFiltered(filters: PlanetFilters, offset: number) {
    const response = await axios.get(PLANETS_URL, {
        params: {
            min_distance_light_year: 0, // always sent, matches every planet (API needs at least 1 filter)
            ...filters, // drop in whatever filters the user picked
            offset: offset, // which page
        },
        headers: {'X-Api-Key': import.meta.env.VITE_API_KEY},
    })
    return response.data
}

// loads several 30-planet pages at once (the API caps each call at 30)
// pages = 3 means offsets offset, offset+30, offset+60 all fetched together
export async function getPlanetsBatch(filters: PlanetFilters, offset: number, pages: number) {
    const calls = []
    for (let i = 0; i < pages; i++) {
        calls.push(getPlanetsFiltered(filters, offset + i * PAGE_SIZE))
    }
    const results = await Promise.all(calls) // wait for all the calls to finish
    return results.flat()                    // [[30], [30], [30]] -> [90]
}

// The API errors on names with a "+" in them (like "BD+20 2457 b"), so we never send one.
// Instead we send the longest piece between the "+" signs ("20 2457 b"), which the API
// CAN search, and then keep only the planets whose name contains the full text.
// Names without a "+" are sent exactly as typed.
export function apiSafeName(name: string): string {
    if (!name.includes('+')) return name
    const pieces = name.split('+').map((piece) => piece.trim())
    return pieces.reduce((longest, piece) => (piece.length > longest.length ? piece : longest), '')
}

// raw name search: every planet whose name CONTAINS the text (API's own rule), 30 at a time
export async function searchPlanetsByName(
    planetSearchedByUser: string,
    signal?: AbortSignal,
    offset = 0
): Promise<Planet[]> {
    const sendName = apiSafeName(planetSearchedByUser)
    const response = await axios.get<Planet[]>(PLANETS_URL, {
        params: { name: sendName, offset },
        headers: { 'X-Api-Key': import.meta.env.VITE_API_KEY },
        signal,
    })

    // we searched for a piece of the name, so filter back down to the full text
    if (sendName !== planetSearchedByUser) {
        const full = planetSearchedByUser.trim().toLowerCase()
        return response.data.filter((planet) => planet.name.toLowerCase().includes(full))
    }
    return response.data
}

export type MatchPage = {
    planets: Planet[]    // planets that pass our search rule (matchPlanets)
    nextOffset: number   // where "Load more" should continue from
    hasMore: boolean     // false once the API has nothing left
}

// Results list + "Load more": fetch pages and keep only the planets that match our rule.
// "Starts with" can filter out a whole page, so it keeps going (max 5 calls)
// until it finds at least one match or the API runs out.
export async function searchPlanetMatches(
    query: string,
    offset: number,
    signal?: AbortSignal
): Promise<MatchPage> {
    const found: Planet[] = []
    let next = offset
    let hasMore = true

    for (let calls = 0; calls < 5; calls++) {
        const batch = await searchPlanetsByName(query, signal, next)
        next += PAGE_SIZE
        found.push(...matchPlanets(batch, query))

        if (batch.length < PAGE_SIZE) {
            hasMore = false // last page
            break
        }
        if (found.length > 0) break // got something to show
    }

    return { planets: found, nextOffset: next, hasMore }
}

// One planet by name.
// exactOnly = true  -> the planet with exactly this name, or null (detail page)
// exactOnly = false -> exact match if there is one, otherwise the first partial match (Compare page)
export async function findPlanetByName(
    name: string,
    signal?: AbortSignal,
    exactOnly = false
): Promise<Planet | null> {
    const trimmed = name.trim()
    if (!trimmed) return null

    const planets = await searchPlanetsByName(trimmed, signal)
    if (!Array.isArray(planets) || planets.length === 0) return null

    const exact = planets.find((planet) => planet.name.toLowerCase() === trimmed.toLowerCase())
    if (exact) return exact
    return exactOnly ? null : planets[0]
}
