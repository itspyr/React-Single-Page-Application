import { useState, useEffect } from 'react'
import SearchBar from "../components/SearchBar.tsx";
import { getPlanets, searchPlanetsByName } from '../services/planetService'
import './Search.css'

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
        <main className="search-page">
            <h1>PLANETDEX</h1>
            <p className="tagline">Light-years away. One search closer...</p>
            <SearchBar onSearch={handleSearch} />
        </main>
    )
}

export default Search