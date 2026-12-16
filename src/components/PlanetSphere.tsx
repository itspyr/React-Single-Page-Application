import { getPlanetColors } from '../utils/planetFormat'
import './PlanetSphere.css'

type PlanetSphereProps = {
    temperature?: number | null
    size?: 'card' | 'large'
}

// The API has no images, so this draws a simple planet tinted by its temperature.
function PlanetSphere({ temperature, size = 'card' }: PlanetSphereProps) {
    const { light, dark } = getPlanetColors(temperature)

    return (
        <div className={`planet-sphere planet-sphere-${size}`} aria-hidden="true">
            <div
                className="planet-sphere-sphere"
                style={{ background: `radial-gradient(circle at 35% 30%, ${light} 0%, ${dark} 75%)` }}
            />
        </div>
    )
}

export default PlanetSphere
