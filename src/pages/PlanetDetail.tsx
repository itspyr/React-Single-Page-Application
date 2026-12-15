import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import CircularProgress from '@mui/material/CircularProgress'
import PlanetVisual from '../components/PlanetVisual'
import { getPlanetByName } from '../services/planetService'
import { getApiErrorMessage } from '../services/apiErrors'
import { describePlanet, getAllStats } from '../utils/planetFormat'
import type { Planet } from '../types/planet'
import './Search.css'
import './Results.css'
import './PlanetDetail.css'

type DetailResult = {
    key: string
    planet: Planet | null
    error: string | null
}

// Detail page for one planet (US-11), opened from the arrow on a result card.
function PlanetDetail() {
    const { name = '' } = useParams()
    const location = useLocation()

    // the results page we came from, if any
    const from = (location.state as { from?: string } | null)?.from
    const backTo = from ?? '/search'
    const backLabel = from?.startsWith('/results') ? 'Back to results' : 'Back to search'

    const [attempt, setAttempt] = useState(0)
    const [result, setResult] = useState<DetailResult | null>(null)
    const requestKey = `${name}#${attempt}`

    useEffect(() => {
        let ignore = false

        getPlanetByName(name)
            .then((planet) => {
                if (!ignore) setResult({ key: requestKey, planet, error: null })
            })
            .catch((err: unknown) => {
                if (!ignore) setResult({ key: requestKey, planet: null, error: getApiErrorMessage(err) })
            })

        return () => {
            ignore = true
        }
    }, [name, requestKey])

    const isLoading = result?.key !== requestKey
    const current = isLoading ? null : result
    const planet = current?.planet

    return (
        <main className="search-page detail-page">
            <div className="detail-inner">
                <Link to={backTo} className="detail-back">← {backLabel}</Link>

                {isLoading && (
                    <div className="results-status">
                        <CircularProgress sx={{ color: '#C9B5E0' }} aria-label="Loading planet" />
                        <p>Loading {name}…</p>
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

                {current && !current.error && !planet && (
                    <div className="results-status">
                        <p>We couldn't find a planet called “{name}”.</p>
                    </div>
                )}

                {planet && (
                    <article className="detail-card">
                        <PlanetVisual temperature={planet.temperature} size="large" />
                        <div>
                            <h1>{planet.name}</h1>
                            <p className="detail-description">{describePlanet(planet)}</p>
                            <dl className="detail-stats">
                                {getAllStats(planet).map((stat) => (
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
