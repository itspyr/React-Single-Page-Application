import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import CircularProgress from '@mui/material/CircularProgress'
import SearchBar from '../components/SearchBar'
import ResultCard from '../components/ResultCard'
import { searchPlanetMatches } from '../services/planetService'
import { getApiErrorMessage } from '../services/apiErrors'
import { isExactMatch } from '../utils/planetFormat'
import { getFrom, planetPath } from '../utils/navigation'
import type { Planet } from '../types/planet'
import './Search.css'
import './Results.css'

// everything loaded so far for one search; "key" says which search (and which retry) it belongs to
type SearchResult = {
    key: string
    planets: Planet[]
    nextOffset: number // where "Load more" continues from
    hasMore: boolean   // false once the API has nothing left
    error: string | null
}

function Results() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const location = useLocation()
    const query = (searchParams.get('name') ?? '').trim()

    const [attempt, setAttempt] = useState(0) // goes up when the user presses "Try again"
    const [result, setResult] = useState<SearchResult | null>(null)
    const [loadingMore, setLoadingMore] = useState(false)
    const [moreError, setMoreError] = useState('')
    const requestKey = `${query}#${attempt}`
    // the page that sent the user here (search page, another results list...)
    const cameFrom = getFrom(location.state)

    // first page of matches whenever the search changes
    useEffect(() => {
        if (!query) return
        const controller = new AbortController() // cancels an old request if the search changes

        searchPlanetMatches(query, 0, controller.signal)
            .then((page) => {
                // typed a planet's full name? skip the list and open that planet.
                // replace = the list page isn't kept in history, and the planet page's
                // "Back" goes to wherever the user was before this list (cameFrom)
                const exact = page.planets.find((planet) => isExactMatch(planet, query))
                if (exact) {
                    navigate(planetPath(exact.name), { replace: true, state: { from: cameFrom } })
                    return
                }
                setResult({ key: requestKey, ...page, error: null })
            })
            .catch((err: unknown) => {
                if (!controller.signal.aborted) {
                    setResult({
                        key: requestKey,
                        planets: [],
                        nextOffset: 0,
                        hasMore: false,
                        error: getApiErrorMessage(err),
                    })
                }
            })

        return () => controller.abort()
    }, [query, requestKey, navigate, cameFrom])

    // still loading until the result for this exact search has arrived
    const isLoading = query !== '' && result?.key !== requestKey
    const current = query !== '' && !isLoading ? result : null

    // "Load more": next batch of matches, added to the end of the list
    async function handleLoadMore() {
        if (!current || loadingMore) return
        setLoadingMore(true)
        setMoreError('')
        try {
            const page = await searchPlanetMatches(query, current.nextOffset)
            setResult((prev) => {
                if (!prev || prev.key !== requestKey) return prev // search changed while loading
                const seen = new Set(prev.planets.map((planet) => planet.name))
                const fresh = page.planets.filter((planet) => !seen.has(planet.name)) // no duplicates
                return { ...prev, planets: [...prev.planets, ...fresh], nextOffset: page.nextOffset, hasMore: page.hasMore }
            })
        } catch (err) {
            setMoreError(getApiErrorMessage(err))
        } finally {
            setLoadingMore(false)
        }
    }

    function handleSearch(newQuery: string) {
        // remember this list, so an exact-match jump can link back to it
        navigate(`/results?name=${encodeURIComponent(newQuery)}`, {
            state: { from: location.pathname + location.search },
        })
    }

    // picked from the dropdown: straight to that planet, "Back" returns to this list
    function handleSelectPlanet(name: string) {
        navigate(planetPath(name), { state: { from: location.pathname + location.search } })
    }

    const count = current?.planets.length ?? 0

    return (
        <main className="search-page results-page">
            <h1>PLANETDEX</h1>
            {/* key resets the search box whenever the search changes */}
            <SearchBar key={query} initialValue={query} onSearch={handleSearch} onSelectPlanet={handleSelectPlanet} />

            {query && (
                <p className="results-query">
                    You searched: <strong>{query}</strong>
                </p>
            )}

            <hr className="results-divider" />

            <section className="results-list" aria-live="polite" aria-busy={isLoading}>
                {!query && (
                    <p className="results-status">Type a planet name above to start exploring.</p>
                )}

                {isLoading && (
                    <div className="results-status">
                        <CircularProgress sx={{ color: '#C9B5E0' }} aria-label="Loading planets" />
                        <p>Searching the galaxy…</p>
                    </div>
                )}

                {current?.error && (
                    <div className="results-status results-error" role="alert">
                        <p>{current.error}</p>
                        <button
                            type="button"
                            className="results-retry"
                            onClick={() => setAttempt((n) => n + 1)}
                        >
                            Try again
                        </button>
                    </div>
                )}

                {/* nothing found at all */}
                {current && !current.error && count === 0 && !current.hasMore && (
                    <div className="results-status">
                        <p>No planets match “{query}”.</p>
                        <p>Check the spelling, or try the first few letters of a name like “Kep”.</p>
                    </div>
                )}

                {/* rare: nothing yet, but the API has more to check */}
                {current && !current.error && count === 0 && current.hasMore && (
                    <div className="results-status">
                        <p>No matches for “{query}” yet. Load more to keep looking.</p>
                    </div>
                )}

                {current && !current.error && count > 0 && (
                    <>
                        <h2 className="results-count">
                            {current.hasMore
                                ? `Showing ${count} ${count === 1 ? 'planet' : 'planets'}, more available`
                                : `${count} ${count === 1 ? 'planet' : 'planets'} found`}
                        </h2>
                        <ul className="results-cards">
                            {current.planets.map((planet) => (
                                <li key={planet.name}>
                                    <ResultCard planet={planet} />
                                </li>
                            ))}
                        </ul>
                    </>
                )}

                {current && !current.error && current.hasMore && (
                    <div className="results-more">
                        {moreError && <p className="results-more-error" role="alert">{moreError}</p>}
                        <button
                            type="button"
                            className="results-load-more"
                            onClick={handleLoadMore}
                            disabled={loadingMore}
                        >
                            {loadingMore ? 'Loading…' : 'Load more'}
                        </button>
                    </div>
                )}
            </section>
        </main>
    )
}

export default Results
