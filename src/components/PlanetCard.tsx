type PlanetCardProps = {
    name: string
    temperature: number
    distanceLightYears: number
}

// calls component with one argument: an object holding all of the props
function PlanetCard({name, temperature, distanceLightYears}: PlanetCardProps) { // : PlanetCardProps type annotation
                                                                                            // says this arg matches prop shape (cant miss a prop)
    return (
        <div className="planet-card"> {/* sets CSS class so you can style it later */}
            <h2>{name}</h2> {/* {} means switch to JS */}
            <p>Temp: {temperature != null ? `${temperature} K` : 'Unknown'}</p> {/* if api does not include temp, show unknown */}
            <p>Distance: {distanceLightYears} light years</p>
        </div>
    )
}

// makes component importable from other files
export default PlanetCard