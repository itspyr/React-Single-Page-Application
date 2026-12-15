import { getPlanetColors } from '../utils/planetFormat'
import './PlanetVisual.css'

type PlanetVisualProps = {
    temperature?: number
    size?: 'card' | 'large'
}

// The API has no images, so this draws a simple planet tinted by its temperature.
function PlanetVisual({ temperature, size = 'card' }: PlanetVisualProps) {
    const { light, dark } = getPlanetColors(temperature)

    return (
        <div className={`planet-visual planet-visual-${size}`} aria-hidden="true">
            <div
                className="planet-visual-sphere"
                style={{ background: `radial-gradient(circle at 35% 30%, ${light} 0%, ${dark} 75%)` }}
            />
        </div>
    )
}

export default PlanetVisual
