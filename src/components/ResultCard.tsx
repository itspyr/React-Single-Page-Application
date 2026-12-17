import { Link, useLocation } from 'react-router-dom'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import PlanetSphere from './PlanetSphere'
import FavoriteButton from './FavoriteButton'
import type { Planet } from '../types/planet'
import { planetPath } from '../utils/navigation'
import { describePlanet, getKeyStats } from '../utils/planetFormat'
import './ResultCard.css'

type ResultCardProps = {
    planet: Planet
}

// One search result: picture on the left, name, description and four stats on the right,
// and an arrow in the corner that opens the planet's detail page.
function ResultCard({ planet }: ResultCardProps) {
    const location = useLocation()

    return (
        <article className="result-card">
            <PlanetSphere planet={planet} />

            <div className="result-card-body">
                <div className="favorite-title">
                    <FavoriteButton planetName={planet.name} />
                    <h2 className="result-card-name">{planet.name}</h2>
                </div>
                <p className="result-card-description">{describePlanet(planet)}</p>

                <dl className="result-card-stats">
                    {getKeyStats(planet).map((stat) => (
                        <div key={stat.label}>
                            <dt>{stat.label}</dt>
                            <dd>{stat.value}</dd>
                        </div>
                    ))}
                </dl>
            </div>

            <Link
                to={planetPath(planet.name)}
                // remembers this results page so the detail page can link back to it
                state={{ from: location.pathname + location.search }}
                className="result-card-link"
                aria-label={`View details for ${planet.name}`}
            >
                <ArrowForwardIcon />
            </Link>
        </article>
    )
}

export default ResultCard
