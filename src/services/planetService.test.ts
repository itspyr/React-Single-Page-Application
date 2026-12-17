// Tests that getPlanetsFiltered asks the API for the right thing.
// We never hit the real API here: axios is replaced with a fake ("mock")
// that just records what it was called with.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'
import { getPlanetsFiltered, apiSafeName, searchPlanetsByName, findPlanetByName } from './planetService'

// replace the whole axios library with fakes for this file
vi.mock('axios')

describe('getPlanetsFiltered', () => {
    beforeEach(() => {
        vi.mocked(axios.get).mockReset() // forget calls from the previous test
        vi.mocked(axios.get).mockResolvedValue({ data: [] }) // pretend the API answered with no planets
        vi.stubEnv('VITE_API_KEY', 'test-key') // fake key, so we can check it gets sent
    })

    it('sends the filters, the page offset, the default filter, and the API key', async () => {
        await getPlanetsFiltered({ min_temperature: 100, max_mass: 2 }, 30)

        // the 1st argument axios got was the URL, the 2nd was the options
        const [url, options] = vi.mocked(axios.get).mock.calls[0]

        expect(url).toBe('https://api.api-ninjas.com/v1/planets')
        expect(options?.params).toEqual({
            min_distance_light_year: 0, // always there: the API needs at least one filter
            min_temperature: 100,
            max_mass: 2,
            offset: 30, // page 2
        })
        expect(options?.headers).toEqual({ 'X-Api-Key': 'test-key' })
    })

    it('with no filters, still sends the default filter so the API accepts it', async () => {
        await getPlanetsFiltered({}, 0)

        const [, options] = vi.mocked(axios.get).mock.calls[0]
        expect(options?.params).toEqual({ min_distance_light_year: 0, offset: 0 })
    })

    it('hands back the planets the API returned', async () => {
        vi.mocked(axios.get).mockResolvedValue({ data: [{ name: 'Mars' }] })

        const planets = await getPlanetsFiltered({}, 0)

        expect(planets).toEqual([{ name: 'Mars' }])
    })
})

// Planet names like "BD+20 2457 b" break the API, so the app never sends a "+"
describe('names with a "+" in them', () => {
    beforeEach(() => {
        vi.mocked(axios.get).mockReset()
        vi.stubEnv('VITE_API_KEY', 'test-key')
    })

    it('apiSafeName: sends the longest piece without the "+"', () => {
        expect(apiSafeName('BD+20 2457 b')).toBe('20 2457 b')
        expect(apiSafeName('BD+')).toBe('BD')
        expect(apiSafeName('Mars')).toBe('Mars') // no "+" = unchanged
    })

    it('searchPlanetsByName: never sends "+" and filters back to the full name', async () => {
        vi.mocked(axios.get).mockResolvedValue({
            data: [{ name: 'BD+20 2457 b' }, { name: 'HD 20 2457 b' }], // both contain "20 2457 b"
        })

        const planets = await searchPlanetsByName('BD+20 2457 b')

        const [, options] = vi.mocked(axios.get).mock.calls[0]
        expect(options?.params).toEqual({ name: '20 2457 b', offset: 0 }) // no "+" sent
        expect(planets).toEqual([{ name: 'BD+20 2457 b' }]) // the other planet is filtered out
    })

    it('findPlanetByName: the planet page can open a "+" planet', async () => {
        vi.mocked(axios.get).mockResolvedValue({ data: [{ name: 'BD+20 2457 b' }] })

        const planet = await findPlanetByName('bd+20 2457 b', undefined, true)

        expect(planet).toEqual({ name: 'BD+20 2457 b' })
    })
})
