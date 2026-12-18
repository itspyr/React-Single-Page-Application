// Tests the favorites storage: adding, toggling off, removing, and keeping each user's list separate.

import { beforeEach, describe, expect, it } from 'vitest'
import {
    addFavorite,
    clearFavorites,
    getFavorites,
    removeFavorite,
    renameFavoritesUser,
} from './favoritesService'

const MARS = { id: 'Mars', name: 'Mars' }
const KEPLER = { id: 'Kepler-22 b', name: 'Kepler-22 b' }

describe('favoritesService', () => {
    beforeEach(() => {
        localStorage.clear() // every test starts with no favorites saved
    })

    it('starts with no favorites', () => {
        expect(getFavorites('allison')).toEqual([])
    })

    it('adds a planet and returns true', () => {
        expect(addFavorite('allison', MARS)).toBe(true)
        expect(getFavorites('allison')).toEqual([MARS])
    })

    it('keeps favorites in the order they were added', () => {
        addFavorite('allison', MARS)
        addFavorite('allison', KEPLER)
        expect(getFavorites('allison')).toEqual([MARS, KEPLER])
    })

    it('adding a planet that is already a favorite removes it and returns false', () => {
        addFavorite('allison', MARS)
        addFavorite('allison', KEPLER)

        expect(addFavorite('allison', MARS)).toBe(false)
        expect(getFavorites('allison')).toEqual([KEPLER])
    })

    it('toggling twice puts the planet back', () => {
        addFavorite('allison', MARS)
        addFavorite('allison', MARS)
        expect(addFavorite('allison', MARS)).toBe(true)
        expect(getFavorites('allison')).toEqual([MARS])
    })

    it('removeFavorite only removes that planet', () => {
        addFavorite('allison', MARS)
        addFavorite('allison', KEPLER)

        removeFavorite('allison', 'Mars')
        expect(getFavorites('allison')).toEqual([KEPLER])
    })

    it('removeFavorite does nothing for a planet that is not a favorite', () => {
        addFavorite('allison', MARS)
        removeFavorite('allison', 'Kepler-22 b')
        expect(getFavorites('allison')).toEqual([MARS])
    })

    it('keeps each user’s favorites separate', () => {
        addFavorite('allison', MARS)
        addFavorite('rushil', KEPLER)

        expect(getFavorites('allison')).toEqual([MARS])
        expect(getFavorites('rushil')).toEqual([KEPLER])

        removeFavorite('allison', 'Mars')
        expect(getFavorites('rushil')).toEqual([KEPLER]) // the other user is untouched
    })

    it('ignores capitalization and extra spaces in the username', () => {
        addFavorite('Allison', MARS)
        expect(getFavorites('  allison ')).toEqual([MARS])
    })

    it('survives a "page reload" because it is saved in localStorage', () => {
        addFavorite('allison', MARS)
        // nothing is kept in memory: reading again comes straight from storage
        expect(JSON.parse(localStorage.getItem('favoritePlanets') ?? '{}')).toEqual({
            allison: [MARS],
        })
    })

    it('treats broken saved data as no favorites instead of crashing', () => {
        localStorage.setItem('favoritePlanets', 'not json{')
        expect(getFavorites('allison')).toEqual([])
        expect(addFavorite('allison', MARS)).toBe(true) // and can save over it
        expect(getFavorites('allison')).toEqual([MARS])
    })

    describe('renameFavoritesUser', () => {
        it('moves favorites to the new username', () => {
            addFavorite('allison', MARS)
            renameFavoritesUser('allison', 'ally')

            expect(getFavorites('ally')).toEqual([MARS])
            expect(getFavorites('allison')).toEqual([])
        })

        it('keeps favorites when only the capitalization changes', () => {
            addFavorite('allison', MARS)
            renameFavoritesUser('allison', 'Allison')
            expect(getFavorites('Allison')).toEqual([MARS])
        })

        it('does nothing when the user has no favorites', () => {
            addFavorite('rushil', KEPLER)
            renameFavoritesUser('allison', 'ally')

            expect(getFavorites('ally')).toEqual([])
            expect(getFavorites('rushil')).toEqual([KEPLER])
        })
    })

    it('clearFavorites removes only that user’s favorites', () => {
        addFavorite('allison', MARS)
        addFavorite('rushil', KEPLER)

        clearFavorites('allison')
        expect(getFavorites('allison')).toEqual([])
        expect(getFavorites('rushil')).toEqual([KEPLER])
    })
})
