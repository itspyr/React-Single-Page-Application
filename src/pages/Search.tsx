import { useState, useEffect } from 'react'
import PlanetCard from '../components/PlanetCard'
import SearchBar from "../components/SearchBar.tsx";
import { getPlanets, searchPlanetsByName } from '../services/planetService'

type Planet = {
    name: string
    temperature: number
    distance_light_year: number
}



function Search() {
    const [planets, setPlanets] = useState<Planet[]>([])

    useEffect(() => {
        async function loadPlanets() {
            const data = await getPlanets()
            setPlanets(data)
        }
        loadPlanets()
    }, [])

    async function handleSearch(query: string) {
        const data = await searchPlanetsByName(query)
        setPlanets(data)
    }

    return (
        <main>
            <h1>Planet Explorer</h1>
            <SearchBar onSearch={handleSearch} />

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

export default Search