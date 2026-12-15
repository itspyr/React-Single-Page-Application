import { useState, useEffect, type FormEvent } from 'react'
import PlanetCard from '../components/PlanetCard'
import { getPlanetsFiltered, type PlanetFilters } from '../services/planetService'
import { useNavigate } from 'react-router-dom'
import './Explore.css'

type Planet = {
    name: string
    temperature: number
    distance_light_year: number
    mass?: number
    radius?: number
}

function Explore() {
    const [planets, setPlanets] = useState<Planet[]>([])
    const [offset, setOffset] = useState(0)
    const navigate = useNavigate()

    // what's typed in each filter box
    const [minTemp, setMinTemp] = useState('')
    const [maxTemp, setMaxTemp] = useState('')
    const [maxDistance, setMaxDistance] = useState('')
    const [minMass, setMinMass] = useState('')
    const [maxMass, setMaxMass] = useState('')

    // filters actually applied (only changes on Apply button clicked)
    const [filters, setFilters] = useState<PlanetFilters>({})
    const [error, setError] = useState('')

    // fetch whenever the filters or page change
    useEffect(() => {
        async function loadPlanets() {
            const data = await getPlanetsFiltered(filters, offset)
            setPlanets(data)
        }
        loadPlanets()
    }, [filters, offset])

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

    return (
        <main className="explore-page">
            <h1>Explore</h1>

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

            <div className="pager">
                <button onClick={() => setOffset(offset - 30)} disabled={offset === 0}>
                    Prev
                </button>
                <span>Page {offset / 30 + 1}</span>
                <button onClick={() => setOffset(offset + 30)} disabled={planets.length < 30}>
                    Next
                </button>
            </div>

            {planets.length === 0 && <p>No planets match those filters.</p>}

            {/* grid container so the CSS can lay cards out in rows */}
            <div className="planet-grid">
                {planets.map((planet) => (
                    <div
                        key={planet.name}
                        className="card-link"
                        onClick={() => navigate(`/results?name=${encodeURIComponent(planet.name)}`)}
                    >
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
        </main>
    )
}

export default Explore