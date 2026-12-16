import { Link } from 'react-router-dom'
import type { Planet } from '../types/planet'
import { planetPath } from '../utils/navigation'

type CompareTableProps = {
  planetA: Planet | null
  planetB: Planet | null
  getClassification: (planet: Planet) => string
  fromUrl: string // this comparison's URL, so the planet page can link back to it
}

type MetricRow = {
  label: string
  getValue: (planet: Planet) => string
  getNumber?: (planet: Planet) => number | null
}

function formatNum(value: number | null, decimals = 4) {
  // Show large values compactly while preserving precision for smaller measurements.
  if (value == null) return 'Unknown'
  if (Math.abs(value) >= 1000) {
    return value.toLocaleString(undefined, { maximumFractionDigits: 2 })
  }
  return Number(value.toFixed(decimals)).toString()
}

function formatTemp(kelvin: number | null) {
  // Display Kelvin alongside Celsius for an easier scientific comparison.
  if (kelvin == null) return 'Unknown'
  return `${formatNum(kelvin, 1)} K (${Math.round(kelvin - 273.15)} °C)`
}

function CompareTable({ planetA, planetB, getClassification, fromUrl }: CompareTableProps) {
  const rows: MetricRow[] = [
    {
      label: 'Classification',
      getValue: (p) => getClassification(p),
    },
    {
      label: 'Surface Temperature',
      getValue: (p) => formatTemp(p.temperature),
      getNumber: (p) => p.temperature,
    },
    {
      label: 'Mass (Jupiters)',
      getValue: (p) => (p.mass != null ? `${formatNum(p.mass, 5)} MJ` : 'Unknown'),
      getNumber: (p) => p.mass,
    },
    {
      label: 'Radius (Jupiters)',
      getValue: (p) => (p.radius != null ? `${formatNum(p.radius, 4)} RJ` : 'Unknown'),
      getNumber: (p) => p.radius,
    },
    {
      label: 'Orbital Period',
      getValue: (p) => (p.period != null ? `${formatNum(p.period, 2)} days` : 'Unknown'),
      getNumber: (p) => p.period,
    },
    {
      label: 'Semi-Major Axis',
      getValue: (p) =>
        p.semi_major_axis != null ? `${formatNum(p.semi_major_axis, 4)} AU` : 'Unknown',
      getNumber: (p) => p.semi_major_axis,
    },
    {
      label: 'Distance from Earth',
      getValue: (p) =>
        p.distance_light_year != null ? `${formatNum(p.distance_light_year, 6)} ly` : 'Unknown',
      getNumber: (p) => p.distance_light_year,
    },
    {
      label: 'Host Star Mass',
      getValue: (p) =>
        p.host_star_mass != null ? `${formatNum(p.host_star_mass, 3)} M☉` : 'Unknown',
      getNumber: (p) => p.host_star_mass,
    },
    {
      label: 'Host Star Temperature',
      getValue: (p) => formatTemp(p.host_star_temperature),
      getNumber: (p) => p.host_star_temperature,
    },
  ]

  function renderHeader(planet: Planet | null, fallback: string) {
    if (!planet) return fallback
    return (
      <Link to={planetPath(planet.name)} state={{ from: fromUrl }} className="compare-table-link">
        {planet.name}
      </Link>
    )
  }

  return (
    <div className="compare-table-wrapper">
      <table className="compare-table">
        <thead>
          <tr>
            <th>Properties &amp; Specifications</th>
            <th>{renderHeader(planetA, 'Planet 1')}</th>
            <th>{renderHeader(planetB, 'Planet 2')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const numA = planetA && row.getNumber ? row.getNumber(planetA) : null
            const numB = planetB && row.getNumber ? row.getNumber(planetB) : null
            // Numeric metrics highlight the larger value in each comparison row.
            const aWins = numA != null && numB != null && numA > numB
            const bWins = numA != null && numB != null && numB > numA

            return (
              <tr key={row.label}>
                <td className="compare-prop-label">{row.label}</td>
                <td className={aWins ? 'compare-cell-highlight' : ''}>
                  {planetA ? row.getValue(planetA) : '—'}
                </td>
                <td className={bWins ? 'compare-cell-highlight' : ''}>
                  {planetB ? row.getValue(planetB) : '—'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default CompareTable
