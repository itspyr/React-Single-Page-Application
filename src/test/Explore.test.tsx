// Tests the Explore filters: bad input shows an error and does NOT call the API.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Explore from '../pages/Explore.tsx'
import { getPlanetsBatch } from '../services/planetService.ts'

// fake the API layer: Explore loads planets on open, we don't want real requests
vi.mock('../services/planetService', () => ({
    getPlanetsBatch: vi.fn().mockResolvedValue([]),
}))

// Explore uses useNavigate (clicking a card), so it has to sit inside a router
function renderExplore() {
    render(
        <MemoryRouter>
            <Explore />
        </MemoryRouter>
    )
}

describe('Explore filters', () => {
    beforeEach(() => {
        vi.mocked(getPlanetsBatch).mockClear() // forget calls from the previous test
    })

    it('min temp higher than max temp shows an error and makes no API call', async () => {
        const user = userEvent.setup()
        renderExplore()

        // the page loads planets once when it opens; wait for that, then start counting
        await screen.findByText('No planets match those filters.')
        vi.mocked(getPlanetsBatch).mockClear()

        // inputs are found by their label text, the same text a user reads
        await user.type(screen.getByLabelText('Min temp (K)'), '500')
        await user.type(screen.getByLabelText('Max temp (K)'), '100')
        await user.click(screen.getByRole('button', { name: 'Apply' }))

        expect(screen.getByText("Min temp can't be higher than max temp")).toBeInTheDocument()
        expect(getPlanetsBatch).not.toHaveBeenCalled() // bad input never reached the API
    })

    it('same check for mass', async () => {
        const user = userEvent.setup()
        renderExplore()
        await screen.findByText('No planets match those filters.')
        vi.mocked(getPlanetsBatch).mockClear()

        await user.type(screen.getByLabelText('Min mass (Jupiters)'), '5')
        await user.type(screen.getByLabelText('Max mass (Jupiters)'), '1')
        await user.click(screen.getByRole('button', { name: 'Apply' }))

        expect(screen.getByText("Min mass can't be higher than max mass")).toBeInTheDocument()
        expect(getPlanetsBatch).not.toHaveBeenCalled()
    })

    it('valid filters DO call the API, with the numbers the user typed', async () => {
        const user = userEvent.setup()
        renderExplore()
        await screen.findByText('No planets match those filters.')
        vi.mocked(getPlanetsBatch).mockClear()

        await user.type(screen.getByLabelText('Min temp (K)'), '100')
        await user.type(screen.getByLabelText('Max temp (K)'), '500')
        await user.click(screen.getByRole('button', { name: 'Apply' }))

        // filters, page 1 (offset 0), 1 page of results (grid view)
        expect(getPlanetsBatch).toHaveBeenCalledWith(
            expect.objectContaining({ min_temperature: 100, max_temperature: 500 }),
            0,
            1
        )
        expect(screen.queryByText("Min temp can't be higher than max temp")).not.toBeInTheDocument()
    })
})
