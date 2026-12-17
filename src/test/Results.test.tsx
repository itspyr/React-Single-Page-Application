// Tests the Results page: loading, showing matches, "Load more", errors, and where it sends the user.

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError } from 'axios'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Results from '../pages/Results'
import { searchPlanetMatches, type MatchPage } from '../services/planetService'
import type { Planet } from '../types/planet'

// fake the API layer so no real requests are made
vi.mock('../services/planetService', () => ({
    searchPlanetMatches: vi.fn(),
    searchPlanetsByName: vi.fn().mockResolvedValue([]), // the search bar's dropdown
}))

const search = vi.mocked(searchPlanetMatches)

// a planet with every number filled in; pass only what a test cares about
function makePlanet(name: string, extra: Partial<Planet> = {}): Planet {
    return {
        name,
        mass: 0.03,
        radius: 0.2,
        period: 290,
        semi_major_axis: 0.85,
        temperature: 262,
        distance_light_year: 620,
        host_star_mass: 0.97,
        host_star_temperature: 5518,
        ...extra,
    }
}

function page(planets: Planet[], hasMore = false, nextOffset = 30): MatchPage {
    return { planets, hasMore, nextOffset }
}

// stand-in planet page that shows which planet it was opened for and where "Back" would go
function FakePlanetPage() {
    const location = useLocation()
    const from = (location.state as { from?: string } | null)?.from ?? 'nowhere'
    return (
        <p>
            Planet page: {decodeURIComponent(location.pathname)} (back to {from})
        </p>
    )
}

// opens the results page as if the user came from the search page
function renderResults(url = '/results?name=kep') {
    const [pathname, query = ''] = url.split('?')
    return render(
        <MemoryRouter initialEntries={[{ pathname, search: query ? `?${query}` : '', state: { from: '/search' } }]}>
            <Routes>
                <Route path="/results" element={<Results />} />
                <Route path="/planets/:name" element={<FakePlanetPage />} />
            </Routes>
        </MemoryRouter>
    )
}

describe('Results page', () => {
    beforeEach(() => {
        search.mockReset()
    })

    it('asks for a search when there is no ?name= in the URL', () => {
        renderResults('/results')

        expect(screen.getByText('Type a planet name above to start exploring.')).toBeInTheDocument()
        expect(search).not.toHaveBeenCalled()
    })

    it('shows a loading message while searching', () => {
        search.mockReturnValue(new Promise(() => {})) // never finishes
        renderResults()

        expect(screen.getByText('Searching the galaxy…')).toBeInTheDocument()
        expect(screen.getByLabelText('Loading planets')).toBeInTheDocument()
    })

    it('searches for what is in the URL and shows a card for each match', async () => {
        search.mockResolvedValue(page([makePlanet('Kepler-22 b'), makePlanet('Kepler-442 b')]))
        renderResults('/results?name=kep')

        expect(await screen.findByRole('heading', { name: '2 planets found' })).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Kepler-22 b' })).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Kepler-442 b' })).toBeInTheDocument()
        expect(screen.getByText('kep', { selector: 'strong' })).toBeInTheDocument() // "You searched: kep"
        expect(screen.queryByText('Searching the galaxy…')).not.toBeInTheDocument()

        expect(search).toHaveBeenCalledWith('kep', 0, expect.any(AbortSignal))
    })

    it('says "planet" (not "planets") for a single match', async () => {
        search.mockResolvedValue(page([makePlanet('Kepler-22 b')]))
        renderResults()

        expect(await screen.findByRole('heading', { name: '1 planet found' })).toBeInTheDocument()
    })

    it('shows each card’s description and key stats', async () => {
        search.mockResolvedValue(
            page([makePlanet('Kepler-22 b', { temperature: 262, mass: null, distance_light_year: 620 })])
        )
        renderResults()

        expect(await screen.findByText(/about 620 light-years from Earth/)).toBeInTheDocument()
        expect(screen.getByText('262 K')).toBeInTheDocument()
        expect(screen.getByText('—')).toBeInTheDocument() // missing mass
    })

    it('tells the user when nothing matches', async () => {
        search.mockResolvedValue(page([]))
        renderResults('/results?name=zzz')

        expect(await screen.findByText('No planets match “zzz”.')).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument()
    })

    it('opens the planet straight away when the search is a planet’s full name', async () => {
        search.mockResolvedValue(page([makePlanet('Kepler-22 b'), makePlanet('Kepler-22 c')]))
        renderResults('/results?name=kepler-22 b')

        // "Back" on the planet page goes where the user was before the results list
        expect(
            await screen.findByText('Planet page: /planets/Kepler-22 b (back to /search)')
        ).toBeInTheDocument()
    })

    it('the arrow on a card opens that planet, with "Back" returning to this results list', async () => {
        const user = userEvent.setup()
        search.mockResolvedValue(page([makePlanet('Kepler-22 b'), makePlanet('Kepler-442 b')]))
        renderResults('/results?name=kep')

        await user.click(await screen.findByRole('link', { name: 'View details for Kepler-442 b' }))

        expect(
            screen.getByText('Planet page: /planets/Kepler-442 b (back to /results?name=kep)')
        ).toBeInTheDocument()
    })

    it('searching again from the search bar loads the new results', async () => {
        const user = userEvent.setup()
        search.mockResolvedValueOnce(page([makePlanet('Kepler-22 b')]))
        search.mockResolvedValueOnce(page([makePlanet('Ross 128 b')]))
        renderResults('/results?name=kep')
        await screen.findByRole('heading', { name: 'Kepler-22 b' })

        const box = screen.getByRole('textbox')
        await user.clear(box)
        await user.type(box, 'ross{Enter}')

        expect(await screen.findByRole('heading', { name: 'Ross 128 b' })).toBeInTheDocument()
        expect(screen.queryByRole('heading', { name: 'Kepler-22 b' })).not.toBeInTheDocument()
        expect(search).toHaveBeenLastCalledWith('ross', 0, expect.any(AbortSignal))
    })

    describe('Load more', () => {
        it('adds the next batch to the end of the list, skipping duplicates', async () => {
            const user = userEvent.setup()
            search.mockResolvedValueOnce(page([makePlanet('Kepler-22 b')], true, 30))
            search.mockResolvedValueOnce(page([makePlanet('Kepler-22 b'), makePlanet('Kepler-442 b')], false, 60))
            renderResults()

            expect(
                await screen.findByRole('heading', { name: 'Showing 1 planet, more available' })
            ).toBeInTheDocument()

            await user.click(screen.getByRole('button', { name: 'Load more' }))

            expect(await screen.findByRole('heading', { name: '2 planets found' })).toBeInTheDocument()
            expect(screen.getAllByRole('heading', { name: 'Kepler-22 b' })).toHaveLength(1) // not twice
            expect(screen.getByRole('heading', { name: 'Kepler-442 b' })).toBeInTheDocument()
            expect(search).toHaveBeenLastCalledWith('kep', 30) // continues where the first batch stopped

            // the API ran out, so the button goes away
            expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument()
        })

        it('shows "Loading…" and can’t be clicked twice while loading', async () => {
            const user = userEvent.setup()
            search.mockResolvedValueOnce(page([makePlanet('Kepler-22 b')], true))
            search.mockReturnValueOnce(new Promise(() => {})) // second batch never finishes
            renderResults()

            await user.click(await screen.findByRole('button', { name: 'Load more' }))

            expect(screen.getByRole('button', { name: 'Loading…' })).toBeDisabled()
        })

        it('keeps the list and shows an error if the next batch fails', async () => {
            const user = userEvent.setup()
            search.mockResolvedValueOnce(page([makePlanet('Kepler-22 b')], true))
            search.mockRejectedValueOnce(new Error('boom'))
            renderResults()

            await user.click(await screen.findByRole('button', { name: 'Load more' }))

            expect(await screen.findByRole('alert')).toHaveTextContent(
                'Something went wrong while loading planets. Please try again.'
            )
            expect(screen.getByRole('heading', { name: 'Kepler-22 b' })).toBeInTheDocument()
            expect(screen.getByRole('button', { name: 'Load more' })).toBeEnabled() // can try again
        })

        it('offers "Load more" when nothing matched yet but the API has more to check', async () => {
            search.mockResolvedValue(page([], true))
            renderResults()

            expect(
                await screen.findByText('No matches for “kep” yet. Load more to keep looking.')
            ).toBeInTheDocument()
            expect(screen.getByRole('button', { name: 'Load more' })).toBeInTheDocument()
        })
    })

    describe('errors', () => {
        it('shows a friendly message when the database can’t be reached', async () => {
            search.mockRejectedValue(new AxiosError('Network Error')) // no response at all
            renderResults()

            expect(await screen.findByRole('alert')).toHaveTextContent(
                "We couldn't reach the planet database."
            )
        })

        it('"Try again" searches again and shows the results once it works', async () => {
            const user = userEvent.setup()
            search.mockRejectedValueOnce(new Error('boom'))
            search.mockResolvedValueOnce(page([makePlanet('Kepler-22 b')]))
            renderResults()

            await user.click(await screen.findByRole('button', { name: 'Try again' }))

            expect(await screen.findByRole('heading', { name: 'Kepler-22 b' })).toBeInTheDocument()
            expect(screen.queryByRole('alert')).not.toBeInTheDocument()
            await waitFor(() => expect(search).toHaveBeenCalledTimes(2))
        })
    })
})
