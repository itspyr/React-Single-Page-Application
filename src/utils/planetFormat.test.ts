// Tests for the search rule shared by the dropdown and the results list.
//
// describe(...) = a group of related tests
// it(...)       = one test: a sentence saying what should happen, then the code that checks it
// expect(x)     = "I expect x to..." followed by a check like .toBe(...) or .toEqual(...)

import { describe, it, expect } from 'vitest'
import { matchPlanets, isExactMatch } from './planetFormat'
import type { Planet } from '../types/planet'

// tiny fake planets: the search rule only looks at the name, so that's all we fill in
function planet(name: string): Planet {
    return { name } as Planet
}

const planets = [planet('Mars'), planet('Kepler-22 b'), planet('HD 1000 m'), planet('Earth')]

// helper so we can compare plain name lists instead of whole objects
function names(list: Planet[]) {
    return list.map((p) => p.name)
}

describe('matchPlanets', () => {
    it('1 letter: keeps every name that CONTAINS the letter', () => {
        // "m" is at the start of Mars and at the end of "HD 1000 m"
        expect(names(matchPlanets(planets, 'm'))).toEqual(['Mars', 'HD 1000 m'])
    })

    it('2+ letters: keeps only names that START WITH the text', () => {
        // "ar" is inside "Mars" and "Earth", but neither STARTS with it
        expect(names(matchPlanets(planets, 'ar'))).toEqual([])
        expect(names(matchPlanets(planets, 'ke'))).toEqual(['Kepler-22 b'])
    })

    it("capital letters don't matter", () => {
        expect(names(matchPlanets(planets, 'MA'))).toEqual(['Mars'])
        expect(names(matchPlanets(planets, 'kEpLeR'))).toEqual(['Kepler-22 b'])
    })

    it('ignores spaces around the search, and an empty search matches nothing', () => {
        expect(names(matchPlanets(planets, '  ea  '))).toEqual(['Earth'])
        expect(matchPlanets(planets, '   ')).toEqual([])
    })
})

describe('isExactMatch', () => {
    it('"mars" matches "Mars" (capitals don\'t matter)', () => {
        expect(isExactMatch(planet('Mars'), 'mars')).toBe(true)
        expect(isExactMatch(planet('Kepler-22 b'), 'KEPLER-22 B')).toBe(true)
    })

    it('a partial name is NOT an exact match', () => {
        expect(isExactMatch(planet('Mars'), 'mar')).toBe(false)
        expect(isExactMatch(planet('Kepler-22 b'), 'kepler')).toBe(false)
    })
})
