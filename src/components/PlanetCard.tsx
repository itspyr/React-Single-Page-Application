import { Link, useLocation } from 'react-router-dom'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import PlanetVisual from './PlanetVisual'
import type { Planet } from '../types/planet'
import { describePlanet, getKeyStats } from '../utils/planetFormat'
import './PlanetCard.css'

type PlanetCardProps = {
    planet: Planet
}

// One search result: picture on the left, name, description and four stats on the right,
// and an arrow in the corner that opens the planet's detail page.
function PlanetCard({ planet }: PlanetCardProps) {
    const location = useLocation()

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
