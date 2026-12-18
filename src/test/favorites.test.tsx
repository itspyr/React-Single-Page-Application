// Tests favorites from the user's side: the star button, the Profile list,
// and favorites following the account when the username changes or the account is deleted.

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import FavoriteButton from '../components/FavoriteButton'
import { AuthContext } from '../context/AuthContext'
import { AuthProvider } from '../context/AuthProvider'
import Profile from '../pages/Profile'
import { deleteUser, registerUser, updateUserDetails } from '../services/authService'
import { addFavorite, getFavorites } from '../services/favoritesService'
import type { AuthContextType } from '../types/auth'

// a pretend logged-in user, so the star button can be tested on its own
function renderStar(planetName: string, username: string | null = 'allison') {
    const auth: AuthContextType = {
        user: username ? { username } : null,
        isAuthenticated: username !== null,
        login: vi.fn(),
        register: vi.fn(),
        resetPasscode: vi.fn(),
        logout: vi.fn(),
    }
    return render(
        <AuthContext.Provider value={auth}>
            <FavoriteButton planetName={planetName} />
        </AuthContext.Provider>
    )
}

// the real Profile page for a logged-in user; clicking a favorite goes to a stand-in planet page
function renderProfile(username: string) {
    localStorage.setItem('planetdex_session', JSON.stringify({ username }))
    return render(
        <MemoryRouter initialEntries={['/profile']}>
            <AuthProvider>
                <Routes>
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/planets/:name" element={<p>Planet detail page</p>} />
                </Routes>
            </AuthProvider>
        </MemoryRouter>
    )
}

beforeEach(() => {
    localStorage.clear()
})

describe('FavoriteButton', () => {
    it('adds the planet when clicked and removes it when clicked again', async () => {
        const user = userEvent.setup()
        renderStar('Mars')

        await user.click(screen.getByRole('button', { name: 'Add Mars to favorites' }))
        expect(getFavorites('allison')).toEqual([{ id: 'Mars', name: 'Mars' }])

        // the label flips, so screen readers know which one it is now
        const star = screen.getByRole('button', { name: 'Remove Mars from favorites' })
        expect(star).toHaveAttribute('aria-pressed', 'true')

        await user.click(star)
        expect(getFavorites('allison')).toEqual([])
        expect(screen.getByRole('button', { name: 'Add Mars to favorites' })).toHaveAttribute(
            'aria-pressed',
            'false'
        )
    })

    it('shows as already favorited for a planet saved earlier', () => {
        addFavorite('allison', { id: 'Mars', name: 'Mars' })
        renderStar('Mars')

        expect(screen.getByRole('button', { name: 'Remove Mars from favorites' })).toHaveAttribute(
            'aria-pressed',
            'true'
        )
    })

    it('only knows about the logged-in user’s favorites', () => {
        addFavorite('rushil', { id: 'Mars', name: 'Mars' })
        renderStar('Mars', 'allison')

        expect(screen.getByRole('button', { name: 'Add Mars to favorites' })).toBeInTheDocument()
    })

    it('is hidden when nobody is logged in', () => {
        renderStar('Mars', null)
        expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('does not set off a click on the card around it (explore cards open the planet page)', async () => {
        const user = userEvent.setup()
        const openPlanet = vi.fn()
        const auth = {
            user: { username: 'allison' },
            isAuthenticated: true,
            login: vi.fn(),
            register: vi.fn(),
            resetPasscode: vi.fn(),
            logout: vi.fn(),
        }
        render(
            <AuthContext.Provider value={auth}>
                <div onClick={openPlanet}>
                    <FavoriteButton planetName="Mars" />
                </div>
            </AuthContext.Provider>
        )

        await user.click(screen.getByRole('button', { name: 'Add Mars to favorites' }))
        expect(openPlanet).not.toHaveBeenCalled()
        expect(getFavorites('allison')).toHaveLength(1)
    })
})

describe('Favorites on the Profile page', () => {
    it('lists the user’s favorites with a count', async () => {
        const user = userEvent.setup()
        addFavorite('allison', { id: 'Mars', name: 'Mars' })
        addFavorite('allison', { id: 'Kepler-22 b', name: 'Kepler-22 b' })
        renderProfile('allison')

        await user.click(screen.getByRole('button', { name: /favorites \(2\)/i }))

        // the ★ before each name is hidden from screen readers, so the button's name is just the planet
        expect(screen.getByRole('button', { name: 'Mars' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Kepler-22 b' })).toBeInTheDocument()
    })

    it('shows a message when there are no favorites', async () => {
        const user = userEvent.setup()
        renderProfile('allison')

        await user.click(screen.getByRole('button', { name: /favorites \(0\)/i }))
        expect(screen.getByText(/you haven't favorited any planets yet/i)).toBeInTheDocument()
    })

    it('Remove takes the planet off the list and out of storage', async () => {
        const user = userEvent.setup()
        addFavorite('allison', { id: 'Mars', name: 'Mars' })
        addFavorite('allison', { id: 'Kepler-22 b', name: 'Kepler-22 b' })
        renderProfile('allison')

        await user.click(screen.getByRole('button', { name: /favorites \(2\)/i }))
        await user.click(screen.getByRole('button', { name: 'Remove Mars from favorites' }))

        expect(screen.queryByRole('button', { name: 'Mars' })).not.toBeInTheDocument()
        expect(screen.getByRole('button', { name: /favorites \(1\)/i })).toBeInTheDocument()
        expect(getFavorites('allison')).toEqual([{ id: 'Kepler-22 b', name: 'Kepler-22 b' }])
    })

    it('clicking a favorite opens that planet’s page', async () => {
        const user = userEvent.setup()
        addFavorite('allison', { id: 'Mars', name: 'Mars' })
        renderProfile('allison')

        await user.click(screen.getByRole('button', { name: /favorites \(1\)/i }))
        await user.click(screen.getByRole('button', { name: 'Mars' }))

        expect(screen.getByText('Planet detail page')).toBeInTheDocument()
    })
})

describe('Favorites and account changes', () => {
    it('favorites follow the user when they change their username', async () => {
        await registerUser('allison', 'secret123')
        addFavorite('allison', { id: 'Mars', name: 'Mars' })

        updateUserDetails('allison', { username: 'ally', name: 'Allison', email: '' })

        expect(getFavorites('ally')).toEqual([{ id: 'Mars', name: 'Mars' }])
        expect(getFavorites('allison')).toEqual([])
    })

    it('deleting the account deletes its favorites', async () => {
        await registerUser('allison', 'secret123')
        addFavorite('allison', { id: 'Mars', name: 'Mars' })

        deleteUser('allison')

        expect(getFavorites('allison')).toEqual([])
    })
})
