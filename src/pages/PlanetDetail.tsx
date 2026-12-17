import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import CircularProgress from '@mui/material/CircularProgress'
import PlanetSphere from '../components/PlanetSphere'
import FavoriteButton from '../components/FavoriteButton'
import { findPlanetByName } from '../services/planetService'
import { getApiErrorMessage } from '../services/apiErrors'
import { describePlanet, getAllStats } from '../utils/planetFormat'
import type { Planet } from '../types/planet'
import { backLabelFor, getFrom } from '../utils/navigation'
import './Search.css'
import './Results.css'       // loading / error message styles
import './PlanetDetail.css'

// what came back for one request; "key" says which planet (and which retry) it belongs to
type DetailResult = {
    key: string
    planet: Planet | null
    error: string | null
}

// Full info for one planet: /planets/<name>
function PlanetDetail() {
    const { name = '' } = useParams()         // the planet name from the URL
    const location = useLocation()
    // whoever sent us here passes their URL along, so "Back" returns there
    // (opened the link directly? falls back to the search page)
    const backTo = getFrom(location.state)
    const backLabel = backLabelFor(backTo) // "Back to compare", "Back to explore", ...

    const [attempt, setAttempt] = useState(0) // goes up when the user presses "Try again"
    const [result, setResult] = useState<DetailResult | null>(null)
    const requestKey = `${name}#${attempt}`

    useEffect(() => {
        if (!name) return
        const controller = new AbortController() // cancels the request if the user leaves

        findPlanetByName(name, controller.signal, true) // true = exact name only
            .then((planet) => setResult({ key: requestKey, planet, error: null }))
            .catch((err: unknown) => {
                if (!controller.signal.aborted) {
                    setResult({ key: requestKey, planet: null, error: getApiErrorMessage(err) })
                }
            })

        return () => controller.abort()
    }, [name, requestKey])

    // still loading until the result for this exact planet has arrived
    const isLoading = result?.key !== requestKey
    const current = isLoading ? null : result

    return (
        <main className="search-page detail-page">
            <div className="detail-inner">
                <Link to={backTo} className="detail-back">← {backLabel}</Link>

                {isLoading && (
                    <div className="results-status" aria-live="polite">
                        <CircularProgress sx={{ color: '#C9B5E0' }} aria-label="Loading planet" />
                        <p>Loading planet…</p>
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

                {current && !current.error && !current.planet && (
                    <div className="results-status">
                        <p>We couldn't find a planet named “{name}”.</p>
                        <Link to="/search" className="detail-back">Search for another planet</Link>
                    </div>
                )}

                {current?.planet && (
                    <article className="detail-card">
                        <FavoriteButton planetName={current.planet.name} className="detail-favorite" />
                        <PlanetSphere planet={current.planet} size="large" />

                        <div>
                            <h1>{current.planet.name}</h1>
                            <p className="detail-description">{describePlanet(current.planet)}</p>

                            <dl className="detail-stats">
                                {getAllStats(current.planet).map((stat) => (
                                    <div key={stat.label}>
                                        <dt>{stat.label}</dt>
                                        <dd>{stat.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </article>
                )}
            </div>
        </main>
    )
}

export default PlanetDetail
