import PlanetIcon from './PlanetIcon'
import FavoriteButton from './FavoriteButton'

type PlanetCardProps = {
    name: string
    temperature: number | null
    distanceLightYears: number | null
    mass?: number | null
    radius?: number | null
}

function PlanetCard({name, temperature, distanceLightYears, mass, radius}: PlanetCardProps) {
    return (
        /* Calls PlanetIcon which creates the icon, instead of creating the icon itself */
        <div className="planet-card">
            <PlanetIcon temperature={temperature} mass={mass} radius={radius} />
            <div className="favorite-title planet-card-title">
                <FavoriteButton planetName={name} />
                <h2>{name}</h2>
            </div>
            <p>Temp: {temperature != null ? `${temperature} K` : 'Unknown'}</p> {/* if api does not include temp, show unknown */}
            <p>Distance: {distanceLightYears != null ? `${distanceLightYears} light years` : 'Unknown'}</p>
        </div>
    )
}

export default PlanetCard
