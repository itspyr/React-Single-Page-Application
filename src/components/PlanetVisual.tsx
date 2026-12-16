import type { Planet } from '../types/planet'
import './PlanetVisual.css'

type PlanetVisualProps = {
  planet: Planet | null
  slotLabel: string
  imageUrl?: string
}

function PlanetVisual({ planet, slotLabel, imageUrl }: PlanetVisualProps) {
  if (!planet) {
    return (
      <div className="planet-visual-box is-empty">
        <div className="planet-visual-placeholder-orbit" />
        <p className="planet-visual-placeholder-text">{slotLabel}</p>
        <span>Search above to load a planet</span>
      </div>
    )
  }

  if (imageUrl) {
    return (
      <div className="planet-visual-box">
        <img src={imageUrl} alt={planet.name} className="planet-visual-image" />
      </div>
    )
  }

  // Scale radius for a visible sphere, capped to prevent extreme planet sizes.
  const size = planet.radius && planet.radius > 0
    ? Math.round(68 + Math.min(planet.radius, 1.5) * 44)
    : 86

  // Give more massive planets a stronger glow, with the effect also capped.
  const glow = planet.mass && planet.mass > 0
    ? Math.round(18 + Math.min(planet.mass, 2) * 14)
    : 20

  // Only larger or heavier planets get a ring, while keeping the visual compact.
  const showRing = (planet.mass ?? 0) >= 0.05 || (planet.radius ?? 0) >= 0.3

  // Maps temperature to colors
  let color = 'grey'
  if (planet.temperature != null) {
    if (planet.temperature < 150) color = 'blue'
    else if (planet.temperature <= 250) color = 'purple'
    else if (planet.temperature <= 400) color = 'sand'
    else if (planet.temperature <= 1000) color = 'red'
    else color = 'white'
  }

  return (
    <div className="planet-visual-box">
      <div className="planet-visual-orbit">
        <div
          className={`planet-visual-sphere ${color}`}
          style={{
            width: size,
            height: size,
            boxShadow: `0 0 ${glow}px rgba(201, 181, 224, 0.35)`,
          }}
        />
        {showRing && (
          <div
            className="planet-visual-ring"
            style={{
              width: Math.round(size * 1.65),
              height: Math.max(18, Math.round(size * 0.3)),
            }}
          />
        )}
      </div>
    </div>
  )
}

export default PlanetVisual
