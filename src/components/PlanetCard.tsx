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
        <div className="planet-card">
            <div className="planet-icon">
                <span
                    className={`planet-dot ${color}`}
                    style={{width: size, height: size}}
                />
                {showRing && (
                    <span
                        className="planet-ring"
                        style={{width: Math.round(size * 1.65), height: Math.max(7, Math.round(size * 0.3))}}
                    />
                )}
            </div>
            <h2>{name}</h2>
            <p>Temp: {temperature != null ? `${temperature} K` : 'Unknown'}</p> {/* if api does not include temp, show unknown */}
            <p>Distance: {distanceLightYears != null ? `${distanceLightYears} light years` : 'Unknown'}</p>
        </div>
    )
}

export default PlanetCard
