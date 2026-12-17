import { useEffect, useRef, useState, type FocusEvent, type MouseEvent } from 'react'
import type { Planet } from '../types/planet'
import './StarMap.css'

type StarMapProps = {
    planets: Planet[]
    onSelect: (name: string) => void // called when a planet is clicked
}

// what's showing in the hover card, plus where to put it (px inside the map)
type Hovered = { planet: Planet; x: number; y: number }

// same temperature buckets as PlanetIcon (getPlanetLook), as SVG fill colors
function tempColor(temp: number | null) {
    if (temp == null) return '#8a8a96' //grey for no temperature on record
    if (temp < 150) return '#5aa9e6'
    if (temp <= 250) return '#9b8cf0'
    if (temp <= 400) return '#d9b77e'
    if (temp <= 1000) return '#e0675f'
    return '#fcd5db'
}

// heavier planet = bigger dot (capped so gas giants don't cover everything)
function dotSize(mass: number | null) {
    if (mass == null) return 4
    return Math.min(10, 3 + Math.sqrt(mass) * 4)
}

// short label like "Temperate Terrestrial"
function classify(planet: Planet) {
    let temp = 'Unknown temp'
    if (planet.temperature != null) {
        if (planet.temperature < 200) temp = 'Cryogenic'
        else if (planet.temperature <= 350) temp = 'Temperate'
        else temp = 'Superheated'
    }
    let size = 'world'
    if (planet.mass != null) {
        if (planet.mass < 0.02) size = 'terrestrial'
        else if (planet.mass < 0.2) size = 'ice / sub-giant'
        else size = 'gas giant'
    }
    return `${temp} ${size}`
}

// turns a name into a number between 0 and 1 that's always the same for that name,
// so each planet keeps its spot on the orbit when the page re-renders
function nameToFraction(name: string) {
    let h = 0
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 100000
    return h / 100000
}

// background stars: made once when the file loads.
// positions are 0-1 so they stretch to fit any screen size
function makeStars(count: number) {
    let seed = 7 // fixed seed = same sky every time
    const rand = () => {
        seed = (seed * 9301 + 49297) % 233280
        return seed / 233280
    }
    return Array.from({ length: count }, () => ({
        x: rand(),
        y: rand(),
        r: rand() < 0.15 ? 1.2 : 0.6,
        opacity: 0.2 + rand() * 0.5,
    }))
}
const STARS = makeStars(220)

function StarMap({ planets, onSelect }: StarMapProps) {
    const boxRef = useRef<HTMLDivElement>(null)
    const svgRef = useRef<SVGSVGElement>(null)
    const [size, setSize] = useState({ w: 800, h: 600 })
    const [hovered, setHovered] = useState<Hovered | null>(null)

    // keep track of the map's real size so it fills the screen and re-centers on resize
    useEffect(() => {
        const box = boxRef.current
        if (!box) return
        const observer = new ResizeObserver(([entry]) => {
            setSize({ w: entry.contentRect.width, h: entry.contentRect.height })
        })
        observer.observe(box)
        return () => observer.disconnect()
    }, [])

    // freeze the orbits while a planet is hovered, or always if the user turned off motion
    useEffect(() => {
        const svg = svgRef.current
        if (!svg) return
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (hovered || reduceMotion) svg.pauseAnimations()
        else svg.unpauseAnimations()
    }, [hovered])

    // only planets with a known distance can be placed
    const placed = planets.filter((p) => p.distance_light_year != null && p.distance_light_year > 0)

    // Earth in the middle; the farthest planet lands near the edge
    const cx = size.w / 2
    const cy = size.h / 2
    const maxR = Math.max(80, Math.min(size.w, size.h) / 2 - 40)
    const maxLog = Math.max(2, ...placed.map((p) => Math.log10(p.distance_light_year! + 1)))

    // distance -> how far from Earth on screen (log scale so near and far both fit)
    const radiusFor = (ly: number) => 22 + (Math.log10(ly + 1) / maxLog) * (maxR - 22)

    // distance rings that fit on this map
    const rings = [10, 100, 1000, 10000].filter((ly) => Math.log10(ly + 1) <= maxLog)

    function showCard(e: MouseEvent<SVGCircleElement> | FocusEvent<SVGCircleElement>, planet: Planet) {
        const box = boxRef.current!.getBoundingClientRect()
        const dot = e.currentTarget.getBoundingClientRect()
        setHovered({
            planet,
            x: dot.left + dot.width / 2 - box.left,
            y: dot.top + dot.height / 2 - box.top,
        })
    }

    return (
        <div className="star-map" ref={boxRef}>
            <svg
                ref={svgRef}
                width={size.w}
                height={size.h}
                role="group"
                aria-label="Star map of planets around Earth. Tab through planets, Enter to open one."
            >
                {STARS.map((s, i) => (
                    <circle key={i} cx={s.x * size.w} cy={s.y * size.h} r={s.r} className="bg-star" opacity={s.opacity} />
                ))}

                {/* everything below is drawn around Earth at (0, 0) */}
                <g transform={`translate(${cx} ${cy})`}>
                    {rings.map((ly) => (
                        <g key={ly}>
                            <circle r={radiusFor(ly)} className="ring" />
                            <text x={4} y={-radiusFor(ly) - 6} className="ring-label">
                                {ly.toLocaleString()} ly
                            </text>
                        </g>
                    ))}

                    {/* dashed line from Earth to the hovered planet */}
                    {hovered && <line x1={0} y1={0} x2={hovered.x - cx} y2={hovered.y - cy} className="reach-line" />}

                    <circle r={10} className="earth" />
                    <circle cx={-3} cy={-3} r={3.5} className="earth-land" />
                    <text y={26} className="earth-label">Earth</text>

                    {placed.map((planet) => {
                        const r = radiusFor(planet.distance_light_year!)
                        const dot = dotSize(planet.mass)
                        const duration = 300 + r * 1.2 // slowww: 5+ minutes per lap, farther = slower
                        const start = nameToFraction(planet.name) * duration // where on the lap it starts
                        const isHovered = hovered?.planet.name === planet.name

                        return (
                            <g key={planet.name}>
                                {/* spins this planet around Earth forever */}
                                <animateTransform
                                    attributeName="transform"
                                    type="rotate"
                                    from="0"
                                    to="360"
                                    dur={`${duration}s`}
                                    begin={`-${start}s`}
                                    repeatCount="indefinite"
                                />
                                <circle
                                    cx={r}
                                    cy={0}
                                    r={isHovered ? dot * 2.2 : dot}
                                    fill={tempColor(planet.temperature)}
                                    className="planet"
                                    tabIndex={0}
                                    role="button"
                                    aria-label={`${planet.name}, ${classify(planet)}`}
                                    onMouseEnter={(e) => showCard(e, planet)}
                                    onMouseLeave={() => setHovered(null)}
                                    onFocus={(e) => showCard(e, planet)}
                                    onBlur={() => setHovered(null)}
                                    onClick={() => onSelect(planet.name)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault()
                                            onSelect(planet.name)
                                        }
                                    }}
                                />
                            </g>
                        )
                    })}
                </g>
            </svg>

            {/* hover card, kept inside the map edges */}
            {hovered && (
                <div
                    className="map-card"
                    style={{
                        left: Math.min(hovered.x + 18, size.w - 230),
                        top: Math.max(8, Math.min(hovered.y - 40, size.h - 170)),
                    }}
                >
                    <strong>{hovered.planet.name}</strong>
                    <span className="map-tag">{classify(hovered.planet)}</span>
                    <span className="map-row">
                        Temp: {hovered.planet.temperature != null ? `${hovered.planet.temperature} K` : 'Unknown'}
                    </span>
                    <span className="map-row">Distance: {hovered.planet.distance_light_year} ly</span>
                    <span className="map-row">
                        Mass: {hovered.planet.mass != null ? `${hovered.planet.mass} Jupiters` : 'Unknown'}
                    </span>
                    <span className="map-hint">Click to view planet →</span>
                </div>
            )}

            {planets.length > placed.length && (
                <p className="map-note">
                    {planets.length - placed.length} planet(s) hidden: no distance on record
                </p>
            )}
        </div>
    )
}

export default StarMap