// Tests for the planet page's "← Back to ___" label.

import { describe, it, expect } from 'vitest'
import { backLabelFor, getFrom } from './navigation'

describe('backLabelFor', () => {
    it('names the page, ignoring the ?... part of the URL', () => {
        expect(backLabelFor('/compare?p1=Mars')).toBe('Back to compare')
        expect(backLabelFor('/compare?p1=Mars&p2=Earth')).toBe('Back to compare')
        expect(backLabelFor('/results?name=ke')).toBe('Back to results')
    })

    it('works for every page that links to a planet', () => {
        expect(backLabelFor('/search')).toBe('Back to search')
        expect(backLabelFor('/explore')).toBe('Back to explore')
        expect(backLabelFor('/profile')).toBe('Back to profile')
    })

    it('falls back to "previous page" for a page it doesn\'t know', () => {
        expect(backLabelFor('/some-new-page')).toBe('Back to previous page')
    })
})

describe('getFrom', () => {
    it('reads where the user came from out of the router state', () => {
        expect(getFrom({ from: '/explore' })).toBe('/explore')
    })

    it('uses /search when there is no state (link opened directly)', () => {
        expect(getFrom(null)).toBe('/search')
    })
})
