import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SearchBar from '../components/SearchBar'
import PlanetVisual from '../components/PlanetVisual'
import CompareTable from '../components/CompareTable'
import { findPlanetByName } from '../services/planetService'
import type { Planet } from '../types/planet'
import { planetPath } from '../utils/navigation'
import './Compare.css'

export type CompareProps = {
  initialPlanetA?: string
  initialPlanetB?: string
  getPlanetImage?: (planet: Planet) => string | undefined
}
// Returns a string describing the planet's temperature and size classification.
function getClassification(planet: Planet): string {
  let temp = 'Unknown Temp'
  if (planet.temperature != null) {
    if (planet.temperature < 200) temp = 'Cryogenic'
    else if (planet.temperature <= 350) temp = 'Temperate'
    else temp = 'Superheated'
  }

  let size = 'World'
  if (planet.mass != null) {
    if (planet.mass < 0.02) size = 'Terrestrial'
    else if (planet.mass < 0.2) size = 'Ice / Sub-Giant'
    else size = 'Gas Giant'
  }

  return `${temp} ${size}`
}

function Compare({
  initialPlanetA = '',
  initialPlanetB = '',
  getPlanetImage,
}: CompareProps) {
  const [searchParams] = useSearchParams()

  const [planetA, setPlanetA] = useState<Planet | null>(null)
  const [planetB, setPlanetB] = useState<Planet | null>(null)

  // this comparison as a URL (/compare?p1=Mars&p2=Earth), so the planet page's
  // "Back to compare" reopens the same two planets instead of an empty page
  const compareParams = new URLSearchParams()
  if (planetA) compareParams.set('p1', planetA.name)
  if (planetB) compareParams.set('p2', planetB.name)
  const compareUrl = compareParams.size > 0 ? `/compare?${compareParams}` : '/compare'
  const [loadingA, setLoadingA] = useState(false)
  const [loadingB, setLoadingB] = useState(false)
  const [errorA, setErrorA] = useState('')
  const [errorB, setErrorB] = useState('')
// loads a planet into slot and prevents loading the same planet into both slots
  async function loadSlot(slot: 'a' | 'b', query: string) {
    const trimmed = query.trim()
    const setLoading = slot === 'a' ? setLoadingA : setLoadingB
    const setError = slot === 'a' ? setErrorA : setErrorB
    const setPlanet = slot === 'a' ? setPlanetA : setPlanetB
    const other = slot === 'a' ? planetB : planetA

    if (!trimmed) {
      setError('Please enter a planet name.')
      return
    }

    if (other && other.name.toLowerCase() === trimmed.toLowerCase()) {
      setError('Please choose a different planet to compare.')
      return
    }

    setError('')
    setLoading(true)

    try {
      const result = await findPlanetByName(trimmed)
      if (!result) {
        setError(`No planet found matching "${trimmed}".`)
        return
      }

      if (other && other.name.toLowerCase() === result.name.toLowerCase()) {
        setError('Please choose two different planets to compare.')
        return
      }

      setPlanet(result)
    } catch {
      setError('Unable to reach the planet API right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }
// loads initial planets from query params if present
  useEffect(() => {
    const paramA = searchParams.get('p1') || initialPlanetA
    const paramB = searchParams.get('p2') || initialPlanetB
    if (!paramA && !paramB) return

    let cancelled = false
    const controller = new AbortController()

    async function loadInitial(
      name: string,
      setPlanet: (p: Planet | null) => void,
      setLoading: (v: boolean) => void,
      setError: (msg: string) => void
    ) {
      if (!name) return
      setLoading(true)
      try {
        const found = await findPlanetByName(name, controller.signal)
        if (!cancelled && found) setPlanet(found)
      } catch {
        if (!cancelled) setError(`Could not load "${name}".`)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadInitial(paramA, setPlanetA, setLoadingA, setErrorA)
    loadInitial(paramB, setPlanetB, setLoadingB, setErrorB)

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [initialPlanetA, initialPlanetB, searchParams])
// render either a selected planet card with a clear button or an empty placeholder
  function renderCard(
    planet: Planet | null,
    label: string,
    onClear: () => void
  ) {
    return (
      <div className="compare-card-slot">
        <PlanetVisual
          planet={planet}
          slotLabel={label}
          imageUrl={planet ? getPlanetImage?.(planet) : undefined}
        />
        <div className="compare-card-meta">
          <div className="compare-card-title-row">
            {planet ? (
              <>
                <Link
                  to={planetPath(planet.name)}
                  state={{ from: compareUrl }}
                  className="compare-planet-name-link"
                >
                  {planet.name}
                </Link>
                <button
                  type="button"
                  className="compare-clear-btn"
                  onClick={onClear}
                  title="Clear planet"
                >
                  ×
                </button>
              </>
            ) : (
              <h2 className="compare-card-placeholder-title">{label}</h2>
            )}
          </div>
          <p className="compare-card-classification">
            Classification: {planet ? getClassification(planet) : '—'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <main className="compare-page">
      <div className="compare-container">
        <h1>Compare Planets</h1>
        <p className="compare-subtitle">
          Pick any two planets to compare their stats side by side.
        </p>
{/* search bar */}
        <section className="compare-search-row">
          <div className="compare-search-slot">
            <SearchBar
              onSearch={(q) => loadSlot('a', q)}
              placeholder="Search Planet 1..."
              clearOnSelect
            />
            {loadingA && <p className="compare-status">Loading planet...</p>}
            {errorA && <p className="compare-error">{errorA}</p>}
          </div>

          <div className="compare-vs-column">
            <span className="compare-vs-badge">VS</span>
          </div>

          <div className="compare-search-slot">
            <SearchBar
              onSearch={(q) => loadSlot('b', q)}
              placeholder="Search Planet 2..."
              clearOnSelect
            />
            {loadingB && <p className="compare-status">Loading planet...</p>}
            {errorB && <p className="compare-error">{errorB}</p>}
          </div>
        </section>
{/* visual preview cards */}
        <section className="compare-cards-grid">
          {renderCard(planetA, 'Planet 1', () => {
            setPlanetA(null)
            setErrorA('')
          })}
          {renderCard(planetB, 'Planet 2', () => {
            setPlanetB(null)
            setErrorB('')
          })}
        </section>
{/* statistics comparison table */}
        <CompareTable
          planetA={planetA}
          planetB={planetB}
          getClassification={getClassification}
          fromUrl={compareUrl}
        />
      </div>
    </main>
  )
}

export default Compare
