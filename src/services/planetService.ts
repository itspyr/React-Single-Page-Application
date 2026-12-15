import axios from 'axios'
import type { Planet } from '../types/planet'

const PLANETS_URL = 'https://api.api-ninjas.com/v1/planets'

function apiHeaders() {
    return { 'X-Api-Key': import.meta.env.VITE_API_KEY }
}

// // async means waiting is involved as API calls take time
// async function getPlanetByName(name: string) {
//     // sending a GET request to the URL provided then storing in 'response'
//     const response = await axios.get('https://api.api-ninjas.com/v1/planets'), {
//         // sets the search filters, in this case we are looking for the name
//         params: {name: name},
//         // sending API key along with the request
//         headers: {'X-Api-Key': import.meta.env.VITE_API_KEY},
//     })
//     // hands back the planet data
//     return response.data
// }

export async function getPlanets(): Promise<Planet[]> {
    const response = await axios.get<Planet[]>(PLANETS_URL, {
        params: { max_temperature: 200 },
        headers: apiHeaders(),
    })
    return response.data
}

export async function searchPlanetsByName(planetSearchedByUser: string): Promise<Planet[]> {
    const response = await axios.get<Planet[]>(PLANETS_URL, {
        params: { name: planetSearchedByUser },
        headers: apiHeaders(),
    })
    return response.data
}

//Added for results page
// returns the one planet with exactly this name, or null if there isn't one
export async function getPlanetByName(name: string): Promise<Planet | null> {
    const planets = await searchPlanetsByName(name)
    const exact = planets.find((planet) => planet.name.toLowerCase() === name.toLowerCase())
    return exact ?? null
}