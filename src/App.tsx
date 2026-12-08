import { useState, useEffect } from 'react'
import PlanetCard from './components/PlanetCard'
import {getPlanets} from './services/planetService'

type Planet = {
  name: string
  temperature: number
  distance_light_year: number
}

function App() {
  const [planets, setPlanets] = useState<Planet[]>([])

  useEffect(() => {
    async function loadPlanets() {
      const data = await getPlanets()
      setPlanets(data)
    }
    loadPlanets()
  }, [])

  return (
      <main>
        <h1>Planet Explorer</h1>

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

export default App