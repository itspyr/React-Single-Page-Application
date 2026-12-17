// Tests the search bar like a user would: render it, press Enter, read the screen.
//
// render(...)  = put the component on a fake page
// screen       = the fake page; we look things up on it the way a user would (by text, by label)
// userEvent    = pretend to be a user typing / clicking

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SearchBar from '../components/SearchBar.tsx'

// the search bar fetches suggestions while you type; make sure no real API call can happen
vi.mock('../services/planetService.ts', () => ({
    searchPlanetsByName: vi.fn().mockResolvedValue([]),
}))

describe('SearchBar', () => {
    it('empty Enter shows "Type a planet name first" and does not search', async () => {
        const user = userEvent.setup()
        const onSearch = vi.fn() // fake function that remembers if it was called
        render(<SearchBar onSearch={onSearch} />)

        // click into the box and press Enter without typing anything
        await user.click(screen.getByPlaceholderText('Search planets...'))
        await user.keyboard('{Enter}')

        expect(screen.getByText('Type a planet name first')).toBeInTheDocument()
        expect(onSearch).not.toHaveBeenCalled() // no search happened
    })

    it('only spaces counts as empty too', async () => {
        const user = userEvent.setup()
        const onSearch = vi.fn()
        render(<SearchBar onSearch={onSearch} />)

        await user.type(screen.getByPlaceholderText('Search planets...'), '   {Enter}')

        expect(screen.getByText('Type a planet name first')).toBeInTheDocument()
        expect(onSearch).not.toHaveBeenCalled()
    })

    it('typing something and pressing Enter searches for it (spaces trimmed)', async () => {
        const user = userEvent.setup()
        const onSearch = vi.fn()
        render(<SearchBar onSearch={onSearch} />)

        await user.type(screen.getByPlaceholderText('Search planets...'), '  mars {Enter}')

        expect(onSearch).toHaveBeenCalledWith('mars')
        expect(screen.queryByText('Type a planet name first')).not.toBeInTheDocument()
    })

    it('the error goes away as soon as you start typing again', async () => {
        const user = userEvent.setup()
        render(<SearchBar onSearch={vi.fn()} />)
        const box = screen.getByPlaceholderText('Search planets...')

        await user.type(box, '{Enter}')
        expect(screen.getByText('Type a planet name first')).toBeInTheDocument()

        await user.type(box, 'm')
        expect(screen.queryByText('Type a planet name first')).not.toBeInTheDocument()
    })
})
