import { Link, useLocation } from 'react-router-dom'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import PlanetVisual from './PlanetVisual'
import type { Planet } from '../types/planet'
import { describePlanet, getKeyStats } from '../utils/planetFormat'
import './PlanetCard.css'

type PlanetCardProps = {
    name: string
    temperature: number | null
    distanceLightYears: number | null
    mass?: number | null
    radius?: number | null
}

function PlanetCard({name, temperature, distanceLightYears, mass, radius}: PlanetCardProps) {
    const size = radius && radius > 0 ? Math.round(18 + Math.min(radius, 1.5) * 10) : 24
    const showRing = (mass ?? 0) >= 0.05 || (radius ?? 0) >= 0.3

    let color = 'purple'
    if (temperature != null) {
        if (temperature < 150) color = 'blue'
        else if (temperature <= 250) color = 'purple'
        else if (temperature <= 400) color = 'sand'
        else color = 'red'
    }

    return (
        <article className="planet-card">
            <PlanetVisual temperature={planet.temperature} />

            <div className="planet-card-body">
                <h2 className="planet-card-name">{planet.name}</h2>
                <p className="planet-card-description">{describePlanet(planet)}</p>

                <dl className="planet-card-stats">
                    {getKeyStats(planet).map((stat) => (
                        <div key={stat.label}>
                            <dt>{stat.label}</dt>
                            <dd>{stat.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>

            <Link
                to={`/planets/${encodeURIComponent(planet.name)}`}
                // remembers this results page so the detail page can link back to it
                state={{ from: location.pathname + location.search }}
                className="planet-card-link"
                aria-label={`View details for ${planet.name}`}
            >
                <ArrowForwardIcon />
            </Link>
        </article>
    )
}

export default PlanetCard
