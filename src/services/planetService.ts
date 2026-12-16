import axios from 'axios'
import type { Planet } from '../types/planet'



export type PlanetFilters = {
    min_temperature?: number
    max_temperature?: number
    max_distance_light_year?: number
    min_mass?: number
    max_mass?: number
}


export async function getPlanetsFiltered(filters: PlanetFilters, offset: number) {
    const response = await axios.get('https://api.api-ninjas.com/v1/planets', {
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
        calls.push(getPlanetsFiltered(filters, offset + i * 30))
    }
    const results = await Promise.all(calls) // wait for all the calls to finish
    return results.flat()                    // [[30], [30], [30]] -> [90]
}

export async function searchPlanetsByName(
    planetSearchedByUser: string,
    signal?: AbortSignal
): Promise<Planet[]> {
    const response = await axios.get<Planet[]>('https://api.api-ninjas.com/v1/planets', {
        params: {name: planetSearchedByUser},
        headers: {'X-Api-Key': import.meta.env.VITE_API_KEY},
        signal,
    })
    return response.data
}

export async function findPlanetByName(
    name: string,
    signal?: AbortSignal
): Promise<Planet | null> {
    const trimmed = name.trim()
    if (!trimmed) return null

    const planets = await searchPlanetsByName(trimmed, signal)
    if (!Array.isArray(planets) || planets.length === 0) {
        return null
    }

    const exactMatch = planets.find(
        (planet) => planet.name.toLowerCase() === trimmed.toLowerCase()
    )
    return exactMatch ?? planets[0]
}
// Detail page: the one planet with exactly this name, or null if there isn't one.
// (findPlanetByName above falls back to the first partial match; this one doesn't.)
export async function getPlanetByName(name: string, signal?: AbortSignal): Promise<Planet | null> {
    const planets = await searchPlanetsByName(name, signal)
    const exact = planets.find((planet) => planet.name.toLowerCase() === name.toLowerCase())
    return exact ?? null
}
