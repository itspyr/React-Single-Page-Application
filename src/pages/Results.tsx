import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import CircularProgress from '@mui/material/CircularProgress'
import SearchBar from '../components/SearchBar'
import ResultCard from '../components/ResultCard'
import { searchPlanetsByName } from '../services/planetService'
import { getApiErrorMessage } from '../services/apiErrors'
import type { Planet } from '../types/planet'
import './Search.css'
import './Results.css'

// what came back for one request; "key" says which search (and which retry) it belongs to
type SearchResult = {
    key: string
    planets: Planet[]
    error: string | null
}

function Results() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const query = (searchParams.get('name') ?? '').trim()

    const [attempt, setAttempt] = useState(0) // goes up when the user presses "Try again"
    const [result, setResult] = useState<SearchResult | null>(null)
    const requestKey = `${query}#${attempt}`

    useEffect(() => {
        if (!query) return
        let ignore = false // stops an old, slow request from overwriting a newer one

        searchPlanetsByName(query)
            .then((planets) => {
                if (!ignore) setResult({ key: requestKey, planets, error: null })
            })
            .catch((err: unknown) => {
                if (!ignore) setResult({ key: requestKey, planets: [], error: getApiErrorMessage(err) })
            })

        return () => {
            ignore = true
        }
    }, [query, requestKey])

    // still loading until the result for this exact search has arrived
    const isLoading = query !== '' && result?.key !== requestKey
    const current = query !== '' && !isLoading ? result : null

    function handleSearch(newQuery: string) {
        navigate(`/results?name=${encodeURIComponent(newQuery)}`)
    }

    return (
        <main className="search-page results-page">
            <h1>PLANETDEX</h1>
            {/* key resets the search box whenever the search changes */}
            <SearchBar key={query} initialValue={query} onSearch={handleSearch} />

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
                            onClick={() => setAttempt((count) => count + 1)}
                        >
                            Try again
                        </button>
                    </div>
                )}

                {current && !current.error && current.planets.length === 0 && (
                    <div className="results-status">
                        <p>No planets match “{query}”.</p>
                        <p>Check the spelling, or try part of a name like “Kepler”.</p>
                    </div>
                )}

                {current && !current.error && current.planets.length > 0 && (
                    <>
                        <h2 className="results-count">
                            {current.planets.length} {current.planets.length === 1 ? 'planet' : 'planets'} found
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
            </section>
        </main>
    )
}

export default Results
