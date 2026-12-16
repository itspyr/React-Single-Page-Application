import PlanetIcon from './PlanetIcon'
import type { Planet } from '../types/planet'
import './PlanetSphere.css'

type PlanetSphereProps = {
    planet: Planet
    size?: 'card' | 'large'
}

// how much bigger than the Explore card icon each picture is drawn
const SCALE = { card: 4, large: 5 }

// The API has no images, so this draws the same planet the Explore cards use, just bigger.
function PlanetSphere({ planet, size = 'card' }: PlanetSphereProps) {
    return (
        <div className={`planet-sphere planet-sphere-${size}`} aria-hidden="true">
            {/* now calls PlanetIcon to make the icon */}
            <PlanetIcon
                temperature={planet.temperature}
                mass={planet.mass}
                radius={planet.radius}
                scale={SCALE[size]}
            />
        </div>
    )
}

export default PlanetSphere
