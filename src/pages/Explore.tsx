import { useState, useEffect } from 'react'
import PlanetCard from '../components/PlanetCard'
import { getPlanetsFiltered } from '../services/planetService'

type Planet = {
    name: string
    temperature: number
    distance_light_year: number

}

function Explore() {
    const [planets, setPlanets] = useState<Planet[]>([])
    const [offset, setOffset] = useState(0)

    useEffect(() => {
        async function loadPlanets() {
            const data = await getPlanetsFiltered({}, offset)
            setPlanets(data)
        }
        loadPlanets()
    }, [offset])

    return (
        <main className="explore-page">
            <h1>Explore</h1>
            <div className="pager">
                <button onClick={() => setOffset(offset - 30)} disabled={offset === 0}>
                    Prev
                </button>
                <span>Page {offset / 30 + 1}</span>
                <button onClick={() => setOffset(offset + 30)} disabled={planets.length < 30}>
                    Next
                </button>
            </div>

            {planets.map((planet) => (
                <PlanetCard
                    key={planet.name}
                    name={planet.name}
                    temperature={planet.temperature}
                    distanceLightYears={planet.distance_light_year}
                />
            ))}
        </main>
    )
}

export default Explore