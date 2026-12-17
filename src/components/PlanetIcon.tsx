import { getPlanetLook } from '../utils/planetFormat'
import './PlanetIcon.css'

type PlanetIconProps = {
    temperature: number | null | undefined
    mass?: number | null
    radius?: number | null
    scale?: number // 1 = the small Explore card size; bigger pictures multiply every size by this
}

// Little planet: color from temperature, size from radius, orbit ring if it's heavy or large.
// The ring tilts the other way when the card around it is hovered (see PlanetIcon.css).
function PlanetIcon({ temperature, mass, radius, scale = 1 }: PlanetIconProps) {
    const { color, size, ring } = getPlanetLook(temperature, mass, radius)

    return (
        <div className="planet-icon" aria-hidden="true">
            <span
                className={`planet-dot ${color}`}
                style={{ width: size * scale, height: size * scale }}
            />
            {ring && (
                <span
                    className="planet-ring"
                    style={{ width: ring.width * scale, height: ring.height * scale }}
                />
            )}
        </div>
    )
}

export default PlanetIcon
