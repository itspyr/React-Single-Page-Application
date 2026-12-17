import { useState, useEffect, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import PlanetCard from '../components/PlanetCard'
import StarMap from '../components/StarMap'
import { getPlanetsBatch, type PlanetFilters } from '../services/planetService'
import type { Planet } from '../types/planet'
import './Explore.css'
import { planetPath } from '../utils/navigation'

const PAGE_SIZE = 30 // the API gives 30 per call
const MAP_PAGES = 3  // map view loads 3 calls at once = 90 planets

function Explore() {
    const navigate = useNavigate()

    const [planets, setPlanets] = useState<Planet[]>([])
    const [offset, setOffset] = useState(0)
    const [view, setView] = useState<'grid' | 'map'>('grid') // which view is showing
    const [panelOpen, setPanelOpen] = useState(true)         // filter panel open/closed (map view)
    const [loading, setLoading] = useState(false)
    const [loadError, setLoadError] = useState('')           // API problems

    // what's typed in each filter box
    const [minTemp, setMinTemp] = useState('')
    const [maxTemp, setMaxTemp] = useState('')
    const [maxDistance, setMaxDistance] = useState('')
    const [minMass, setMinMass] = useState('')
    const [maxMass, setMaxMass] = useState('')

    // filters actually applied (only changes on Apply button clicked)
    const [filters, setFilters] = useState<PlanetFilters>({})
    const [error, setError] = useState('') // validation problems

    // how many planets one "page" is: 30 in grid, 90 on the map
    const step = view === 'map' ? PAGE_SIZE * MAP_PAGES : PAGE_SIZE

    // fetch whenever the filters, page, or view change
    useEffect(() => {
        let cancelled = false // ignore old responses if something changed mid-load

        async function loadPlanets() {
            setLoading(true)
            try {
                const data = await getPlanetsBatch(filters, offset, view === 'map' ? MAP_PAGES : 1)
                if (!cancelled) {
                    setPlanets(data)
                    setLoadError('')
                }
            } catch {
                if (!cancelled) {
                    setPlanets([])
                    setLoadError("Couldn't load planets right now. Try again in a moment.")
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        loadPlanets()

        return () => {
            cancelled = true
        }
    }, [filters, offset, view])

    function handleApply(e: FormEvent) {
        e.preventDefault() // always first: stops the page reload

        // validation: min can't be bigger than max
        if (minTemp && maxTemp && Number(minTemp) > Number(maxTemp)) {
            setError("Min temp can't be higher than max temp")
            return
        }
        if (minMass && maxMass && Number(minMass) > Number(maxMass)) {
            setError("Min mass can't be higher than max mass")
            return
        }

        setError('') // valid, so clear any old error
        setFilters({
            min_temperature: minTemp ? Number(minTemp) : undefined,
            max_temperature: maxTemp ? Number(maxTemp) : undefined,
            max_distance_light_year: maxDistance ? Number(maxDistance) : undefined,
            min_mass: minMass ? Number(minMass) : undefined,
            max_mass: maxMass ? Number(maxMass) : undefined,
        })
        setOffset(0) // new filters, so back to page 1
    }

    // switching views starts back at page 1 (page sizes are different)
    function switchView(next: 'grid' | 'map') {
        setView(next)
        setOffset(0)
    }

    function goToPlanet(name: string) {
        // straight to the planet (we already know its exact name); Back returns to Explore
        navigate(planetPath(name), { state: { from: '/explore' } })
    }

    // Prev / Page / Next, used by both views
    const pager = (
        <div className="pager">
            <button onClick={() => setOffset(offset - step)} disabled={offset === 0 || loading}>
                Prev
            </button>
            <span>Page {offset / step + 1}</span>
            <button onClick={() => setOffset(offset + step)} disabled={planets.length < step || loading}>
                Next
            </button>
        </div>
    )

    return (
        <main className={`explore-page ${view === 'map' ? 'map-mode' : ''}`}>
            {/* title, view toggle, filters. On the map this floats in the top-left */}
            <div className="explore-controls">
                <div className="controls-header">
                    <h1>Explore</h1>

                    <div className="view-toggle" role="group" aria-label="Choose view">
                        <button
                            type="button"
                            className={view === 'grid' ? 'active' : ''}
                            aria-pressed={view === 'grid'}
                            onClick={() => switchView('grid')}
                        >
                            Grid
                        </button>
                        <button
                            type="button"
                            className={view === 'map' ? 'active' : ''}
                            aria-pressed={view === 'map'}
                            onClick={() => switchView('map')}
                        >
                            Map
                        </button>
                    </div>

                    {/* map only: hide the filters so they don't block the view */}
                    {view === 'map' && (
                        <button
                            type="button"
                            className="panel-toggle"
                            aria-expanded={panelOpen}
                            onClick={() => setPanelOpen(!panelOpen)}
                        >
                            {panelOpen ? 'Hide filters' : 'Filters'}
                        </button>
                    )}
                </div>

                {(view === 'grid' || panelOpen) && (
                    <>
                        <form className="filters" onSubmit={handleApply}>
                            <label>
                                Min temp (K)
                                <input type="number" value={minTemp} onChange={(e) => setMinTemp(e.target.value)} />
                            </label>
                            <label>
                                Max temp (K)
                                <input type="number" value={maxTemp} onChange={(e) => setMaxTemp(e.target.value)} />
                            </label>
                            <label>
                                Max distance (light years)
                                <input type="number" value={maxDistance} onChange={(e) => setMaxDistance(e.target.value)} />
                            </label>
                            <label>
                                Min mass (Jupiters)
                                <input type="number" value={minMass} onChange={(e) => setMinMass(e.target.value)} />
                            </label>
                            <label>
                                Max mass (Jupiters)
                                <input type="number" value={maxMass} onChange={(e) => setMaxMass(e.target.value)} />
                            </label>
                            <button type="submit">Apply</button>
                        </form>

                        {error && <p className="error">{error}</p>}
                    </>
                )}
            </div>

            {/* loading / API error / no results */}
            {loading && <p className="status">Loading planets…</p>}
            {loadError && <p className="status error">{loadError}</p>}
            {!loading && !loadError && planets.length === 0 && (
                <p className="status">No planets match those filters.</p>
            )}

            {view === 'grid' ? (
                <>
                    {pager}

                    {/* grid container so the CSS can lay cards out in rows */}
                    <div className="planet-grid">
                        {planets.map((planet) => (
                            <div key={planet.name} className="card-link" onClick={() => goToPlanet(planet.name)}>
                                <PlanetCard
                                    name={planet.name}
                                    temperature={planet.temperature}
                                    distanceLightYears={planet.distance_light_year}
                                    mass={planet.mass}
                                    radius={planet.radius}
                                />
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <>
                    <StarMap planets={planets} onSelect={goToPlanet} />
                    {pager}
                </>
            )}
        </main>
    )
}

export default Explore