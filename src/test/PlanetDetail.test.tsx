// Tests the planet details page: loading, showing every stat, not found, errors, the Back link and the star.

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../context/AuthProvider'
import PlanetDetail from '../pages/PlanetDetail'
import { getFavorites } from '../services/favoritesService'
import { findPlanetByName } from '../services/planetService'
import type { Planet } from '../types/planet'

// fake the API layer so no real requests are made
vi.mock('../services/planetService', () => ({
    findPlanetByName: vi.fn(),
}))

const findPlanet = vi.mocked(findPlanetByName)

const KEPLER: Planet = {
    name: 'Kepler-22 b',
    mass: 0.03,
    radius: 0.2,
    period: 289.9,
    semi_major_axis: 0.849,
    temperature: 262,
    distance_light_year: 620,
    host_star_mass: 0.97,
    host_star_temperature: 5518,
}

// opens /planets/<name>; "from" is the page that sent the user here, like the real links pass along
function renderDetail(name = 'Kepler-22 b', from?: string) {
    return render(
        <MemoryRouter
            initialEntries={[{ pathname: `/planets/${encodeURIComponent(name)}`, state: from ? { from } : null }]}
        >
            <AuthProvider>
                <Routes>
                    <Route path="/planets/:name" element={<PlanetDetail />} />
                    <Route path="/search" element={<p>Search page</p>} />
                    <Route path="/results" element={<p>Results page</p>} />
                </Routes>
            </AuthProvider>
        </MemoryRouter>
    )
}

describe('Planet details page', () => {
    beforeEach(() => {
        findPlanet.mockReset()
        localStorage.clear()
    })

    it('shows a loading message while the planet loads', () => {
        findPlanet.mockReturnValue(new Promise(() => {})) // never finishes
        renderDetail()

        expect(screen.getByText('Loading planet…')).toBeInTheDocument()
        expect(screen.getByLabelText('Loading planet')).toBeInTheDocument()
    })

    it('looks up the exact planet from the URL (spaces and all)', async () => {
        findPlanet.mockResolvedValue(KEPLER)
        renderDetail('Kepler-22 b')

        await screen.findByRole('heading', { name: 'Kepler-22 b' })
        expect(findPlanet).toHaveBeenCalledWith('Kepler-22 b', expect.any(AbortSignal), true)
    })

    it('shows the name, a description and every stat', async () => {
        findPlanet.mockResolvedValue(KEPLER)
        renderDetail()

        expect(await screen.findByRole('heading', { level: 1, name: 'Kepler-22 b' })).toBeInTheDocument()
        expect(screen.getByText(/about 620 light-years from Earth/)).toBeInTheDocument()
        expect(screen.getByText(/289\.9 Earth days to orbit its star/)).toBeInTheDocument()

        // label -> value, exactly as each row reads on screen
        const expected: Record<string, string> = {
            'Mass': '0.03 × Jupiter',
            'Radius': '0.2 × Jupiter',
            'Orbital period': '289.9 Earth days',
            'Distance from its star': '0.849 AU',
            'Temperature': '262 K',
            'Distance from Earth': '620 light-years',
            'Host star mass': '0.97 × Sun',
            'Host star temperature': '5,518 K',
        }
        for (const [label, value] of Object.entries(expected)) {
            const row = screen.getByText(label).parentElement as HTMLElement
            expect(within(row).getByText(value)).toBeInTheDocument()
        }
    })

    it('shows "—" for numbers the database doesn’t have', async () => {
        findPlanet.mockResolvedValue({ ...KEPLER, mass: null, host_star_mass: null })
        renderDetail()

        await screen.findByRole('heading', { name: 'Kepler-22 b' })
        const massRow = screen.getByText('Mass').parentElement as HTMLElement
        expect(within(massRow).getByText('—')).toBeInTheDocument()
        expect(screen.getAllByText('—')).toHaveLength(2)
    })

    it('says so when there is no planet with that name', async () => {
        const user = userEvent.setup()
        findPlanet.mockResolvedValue(null)
        renderDetail('Nope')

        expect(await screen.findByText('We couldn\'t find a planet named “Nope”.')).toBeInTheDocument()

        await user.click(screen.getByRole('link', { name: 'Search for another planet' }))
        expect(screen.getByText('Search page')).toBeInTheDocument()
    })

    it('shows an error, and "Try again" loads the planet once it works', async () => {
        const user = userEvent.setup()
        findPlanet.mockRejectedValueOnce(new Error('boom'))
        findPlanet.mockResolvedValueOnce(KEPLER)
        renderDetail()

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Something went wrong while loading planets. Please try again.'
        )

        await user.click(screen.getByRole('button', { name: 'Try again' }))

        expect(await screen.findByRole('heading', { name: 'Kepler-22 b' })).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
        expect(findPlanet).toHaveBeenCalledTimes(2)
    })

    describe('Back link', () => {
        it('goes to the search page when the planet was opened directly', async () => {
            const user = userEvent.setup()
            findPlanet.mockResolvedValue(KEPLER)
            renderDetail()

            await user.click(screen.getByRole('link', { name: '← Back to search' }))
            expect(screen.getByText('Search page')).toBeInTheDocument()
        })

        it('goes back to the page that opened the planet', async () => {
            const user = userEvent.setup()
            findPlanet.mockResolvedValue(KEPLER)
            renderDetail('Kepler-22 b', '/results?name=kep')

            const back = screen.getByRole('link', { name: '← Back to results' })
            expect(back).toHaveAttribute('href', '/results?name=kep')

            await user.click(back)
            expect(screen.getByText('Results page')).toBeInTheDocument()
        })
    })

    describe('favorite star', () => {
        it('adds and removes the planet from the logged-in user’s favorites', async () => {
            const user = userEvent.setup()
            localStorage.setItem('planetdex_session', JSON.stringify({ username: 'allison' }))
            findPlanet.mockResolvedValue(KEPLER)
            renderDetail()

            await user.click(await screen.findByRole('button', { name: 'Add Kepler-22 b to favorites' }))
            expect(getFavorites('allison')).toEqual([{ id: 'Kepler-22 b', name: 'Kepler-22 b' }])

            await user.click(screen.getByRole('button', { name: 'Remove Kepler-22 b from favorites' }))
            expect(getFavorites('allison')).toEqual([])
        })

        it('is not shown while the planet is still loading', () => {
            localStorage.setItem('planetdex_session', JSON.stringify({ username: 'allison' }))
            findPlanet.mockReturnValue(new Promise(() => {}))
            renderDetail()

            expect(screen.queryByRole('button', { name: /favorites/ })).not.toBeInTheDocument()
        })
    })
})
