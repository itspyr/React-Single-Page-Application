import type { Planet } from '../types/planet'

const EMPTY = '—'

export type PlanetStat = {
    label: string
    value: string
}

// 12.3456 -> "12.35", missing -> "—", very small numbers -> "< 0.01"
// the API sends null for anything it doesn't know
export function formatNumber(value: number | null | undefined, maxDigits = 2): string {
    if (value == null || Number.isNaN(value)) return EMPTY
    if (value !== 0 && Math.abs(value) < 0.01) return '< 0.01'
    return value.toLocaleString(undefined, { maximumFractionDigits: maxDigits })
}

function withUnit(value: number | null | undefined, unit: string, maxDigits = 2): string {
    const number = formatNumber(value, maxDigits)
    return number === EMPTY ? EMPTY : `${number} ${unit}`
}

// planets this close are in our own solar system (the nearest star is over 4 light-years away)
function isInSolarSystem(planet: Planet): boolean {
    // != null catches both null and undefined (null < 0.001 is true in JS, so this check matters)
    return planet.distance_light_year != null && planet.distance_light_year < 0.001
}

// The API has no descriptions, so we build one from the numbers it does give us.
export function describePlanet(planet: Planet): string {
    const sentences: string[] = []
    const inSolarSystem = isInSolarSystem(planet)

    if (inSolarSystem) {
        sentences.push(`${planet.name} is part of our own solar system.`)
    } else if (planet.distance_light_year != null) {
        sentences.push(
            `${planet.name} is about ${formatNumber(planet.distance_light_year, 1)} light-years from Earth.`
        )
    }

    if (planet.period != null) {
        const star = inSolarSystem ? 'the Sun' : 'its star'
        sentences.push(`It takes about ${formatNumber(planet.period, 1)} Earth days to orbit ${star}.`)
    }

    if (planet.temperature != null) {
        const celsius = Math.round(planet.temperature - 273.15)
        sentences.push(
            `Its average temperature is around ${formatNumber(planet.temperature, 0)} K (${celsius.toLocaleString()} °C).`
        )
    }

    if (sentences.length === 0) {
        return `The planet database doesn't have much information about ${planet.name} yet.`
    }
    return sentences.join(' ')
}

// the four stats shown on a result card
export function getKeyStats(planet: Planet): PlanetStat[] {
    return [
        { label: 'Mass', value: withUnit(planet.mass, '× Jupiter') },
        { label: 'Radius', value: withUnit(planet.radius, '× Jupiter') },
        { label: 'Orbit', value: withUnit(planet.period, 'days', 1) },
        { label: 'Temp', value: withUnit(planet.temperature, 'K', 0) },
    ]
}

// every stat the API gives, for the detail page
export function getAllStats(planet: Planet): PlanetStat[] {
    return [
        { label: 'Mass', value: withUnit(planet.mass, '× Jupiter') },
        { label: 'Radius', value: withUnit(planet.radius, '× Jupiter') },
        { label: 'Orbital period', value: withUnit(planet.period, 'Earth days', 1) },
        { label: 'Distance from its star', value: withUnit(planet.semi_major_axis, 'AU', 3) },
        { label: 'Temperature', value: withUnit(planet.temperature, 'K', 0) },
        { label: 'Distance from Earth', value: withUnit(planet.distance_light_year, 'light-years', 1) },
        { label: 'Host star mass', value: withUnit(planet.host_star_mass, '× Sun') },
        { label: 'Host star temperature', value: withUnit(planet.host_star_temperature, 'K', 0) },
    ]
}

// Colors for the planet picture: cold planets look blue, hot planets look orange.
export function getPlanetColors(temperature: number | null | undefined): { light: string; dark: string } {
    if (temperature == null) {
        return { light: '#C9B5E0', dark: '#6061B6' }
    }
    const heat = Math.min(Math.max((temperature - 50) / 1450, 0), 1) // 50 K -> 0, 1500 K -> 1
    const hue = Math.round(220 - heat * 200)
    return { light: `hsl(${hue} 60% 70%)`, dark: `hsl(${hue} 55% 25%)` }
}

// ===== Search rules (one place, used by the dropdown AND the results list) =====

// 1 letter   -> names that CONTAIN it    ("e" matches "Kepler-22 b" and "Earth")
// 2+ letters -> names that START WITH it ("ke" matches "Kepler-22 b", not "Ross 128 b")
// capital letters don't matter
export function matchPlanets(planets: Planet[], query: string): Planet[] {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return planets.filter((planet) => {
        const name = planet.name.toLowerCase()
        return q.length === 1 ? name.includes(q) : name.startsWith(q)
    })
}

// true when the search is this planet's full name ("mars" = "Mars")
export function isExactMatch(planet: Planet, query: string): boolean {
    return planet.name.toLowerCase() === query.trim().toLowerCase()
}
