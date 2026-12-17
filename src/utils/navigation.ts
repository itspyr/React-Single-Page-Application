// Helpers for the planet page's "← Back to ___" link.
//
// Any page that sends the user to a planet passes its own URL along:
//     navigate(planetPath(name), { state: { from: '/explore' } })
//     <Link to={planetPath(name)} state={{ from: currentUrl }}>
// The planet page reads it back to know where "Back" goes and what to call it.

export type FromState = { from?: string } | null

// /planets/<name>, with spaces etc. made URL-safe
export function planetPath(name: string): string {
    return `/planets/${encodeURIComponent(name)}`
}

// where the user came from, or a fallback if they opened the link directly
export function getFrom(state: unknown, fallback = '/search'): string {
    return (state as FromState)?.from ?? fallback
}

// "/compare?p1=Mars&p2=Earth" -> "Back to compare"
const PAGE_NAMES: Record<string, string> = {
    '/': 'search',
    '/search': 'search',
    '/results': 'results',
    '/explore': 'explore',
    '/compare': 'compare',
    '/profile': 'profile',
}

export function backLabelFor(from: string): string {
    const path = from.split('?')[0] // ignore the ?name=... part
    return `Back to ${PAGE_NAMES[path] ?? 'previous page'}`
}
