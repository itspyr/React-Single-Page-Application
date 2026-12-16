import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Compare from '../pages/Compare'
import type { Planet } from '../types/planet'
// Mock planet data for testing
const earth: Planet = {
  name: 'Earth',
  mass: 0.00315,
  radius: 0.0892,
  period: 365.2,
  semi_major_axis: 1,
  temperature: 288,
  distance_light_year: 0,
  host_star_mass: 1,
  host_star_temperature: 6000,
}

const neptune: Planet = {
  name: 'Neptune',
  mass: 0.0537,
  radius: 0.346,
  period: 59800,
  semi_major_axis: 30.07,
  temperature: 72,
  distance_light_year: 0.000478,
  host_star_mass: 1,
  host_star_temperature: 6000,
}

const mysteryWorld: Planet = {
  name: 'Mystery-1',
  mass: 2.5,
  radius: null,
  period: 120,
  semi_major_axis: null,
  temperature: null,
  distance_light_year: null,
  host_star_mass: 0.5,
  host_star_temperature: null,
}

const mockFindPlanetByName = vi.fn()
const mockSearchPlanetsByName = vi.fn()

// Replace API calls with controlled mocks so the tests stay fast and predictable.
vi.mock('../services/planetService', () => ({
  findPlanetByName: (...args: unknown[]) => mockFindPlanetByName(...args),
  searchPlanetsByName: (...args: unknown[]) => mockSearchPlanetsByName(...args),
}))

// Stand-in detail route lets the test verify that planet links navigate correctly.
function PlanetRouteStub() {
  const { name } = useParams()
  return <h2>Planet Detail: {name}</h2>
}

function renderCompare(initialUrl = '/compare') {
  return render(
    <MemoryRouter initialEntries={[initialUrl]}>
      <Routes>
        <Route path="/compare" element={<Compare />} />
        <Route path="/planets/:name" element={<PlanetRouteStub />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('Compare page', () => {
  beforeEach(() => {
    // Reset mocks and restore the default planet lookup data for each test.
    vi.clearAllMocks()
    mockSearchPlanetsByName.mockResolvedValue([])
    mockFindPlanetByName.mockImplementation(async (name: string) => {
      const lower = name.toLowerCase()
      if (lower === 'earth') return earth
      if (lower === 'neptune') return neptune
      if (lower === 'mystery-1') return mysteryWorld
      return null
    })
  })

  it('loads planets from ?p1= and ?p2= in the URL and shows their stats in the table', async () => {
    // This test makes sure URL-selected planets load and their stats appear.
    renderCompare('/compare?p1=Earth&p2=Neptune')

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: 'Earth' })).toHaveLength(2)
      expect(screen.getAllByRole('link', { name: 'Neptune' })).toHaveLength(2)
    })

    expect(screen.getByText('288 K (15 °C)')).toBeInTheDocument()
    expect(screen.getByText('72 K (-201 °C)')).toBeInTheDocument()
    expect(screen.getByText('0.00315 MJ')).toBeInTheDocument()
    expect(screen.getByText('0.0537 MJ')).toBeInTheDocument()
    expect(screen.getByText('0.0892 RJ')).toBeInTheDocument()
    expect(screen.getByText('0.346 RJ')).toBeInTheDocument()
    expect(screen.getByText('365.2 days')).toBeInTheDocument()
    expect(screen.getByText('59,800 days')).toBeInTheDocument()
    expect(screen.getByText('1 AU')).toBeInTheDocument()
    expect(screen.getByText('30.07 AU')).toBeInTheDocument()
  })

  it('searches planets manually in both slots without URL params', async () => {
    // This test fills both search boxes and confirms each selected planet appears.
    const user = userEvent.setup()
    renderCompare('/compare')

    const slot1Input = screen.getByPlaceholderText('Search Planet 1...')
    const slot2Input = screen.getByPlaceholderText('Search Planet 2...')
    const searchButtons = screen.getAllByRole('button', { name: 'Search' })

    await user.type(slot1Input, 'Earth')
    await user.click(searchButtons[0])

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: 'Earth' })).toHaveLength(2)
    })

    await user.type(slot2Input, 'Neptune')
    await user.click(searchButtons[1])

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: 'Neptune' })).toHaveLength(2)
    })

    expect(screen.getByText('288 K (15 °C)')).toBeInTheDocument()
    expect(screen.getByText('72 K (-201 °C)')).toBeInTheDocument()
  })

  it('shows Unknown for missing planet fields', async () => {
    // This test checks that unavailable planet data is shown as Unknown.
    renderCompare('/compare?p1=Earth&p2=Mystery-1')

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: 'Mystery-1' })).toHaveLength(2)
    })

    expect(screen.getAllByText('Unknown').length).toBeGreaterThanOrEqual(4)
  })

  it('clears a selected planet when clicking the clear button', async () => {
    // This test removes one planet and confirms the other selection stays visible.
    const user = userEvent.setup()
    renderCompare('/compare?p1=Earth&p2=Neptune')

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: 'Earth' })).toHaveLength(2)
    })

    const clearButtons = screen.getAllByRole('button', { name: '×' })
    await user.click(clearButtons[0])

    expect(screen.queryByRole('link', { name: 'Earth' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Neptune' })).toHaveLength(2)
    expect(screen.getByRole('heading', { name: 'Planet 1' })).toBeInTheDocument()
  })

  it('validates empty, duplicate, and unknown planet searches', async () => {
    // This test verifies validation for blank, repeated, and unrecognized names.
    const user = userEvent.setup()
    renderCompare('/compare?p1=Earth')

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: 'Earth' })).toHaveLength(2)
    })

    const searchButtons = screen.getAllByRole('button', { name: 'Search' })
    await user.click(searchButtons[1])
    expect(screen.getByText('Type a planet name first')).toBeInTheDocument()

    const slot2Input = screen.getByPlaceholderText('Search Planet 2...')
    await user.type(slot2Input, 'Earth')
    await user.click(searchButtons[1])
    expect(
      screen.getByText('Please choose a different planet to compare.')
    ).toBeInTheDocument()

    await user.clear(slot2Input)
    await user.type(slot2Input, 'PlutoX')
    await user.click(searchButtons[1])
    expect(
      await screen.findByText('No planet found matching "PlutoX".')
    ).toBeInTheDocument()
  })

  it('shows an error message when the planet API fails', async () => {
    // This test simulates an API failure and checks the friendly error message.
    const user = userEvent.setup()
    mockFindPlanetByName.mockRejectedValueOnce(new Error('Network Error'))

    renderCompare('/compare')

    await user.type(screen.getByPlaceholderText('Search Planet 1...'), 'Mars')
    await user.click(screen.getAllByRole('button', { name: 'Search' })[0])

    expect(
      await screen.findByText(
        'Unable to reach the planet API right now. Please try again.'
      )
    ).toBeInTheDocument()
  })

  it('links planet names to their planet detail routes', async () => {
    // This test follows a planet link and confirms it reaches the detail page.
    const user = userEvent.setup()
    renderCompare('/compare?p1=Earth&p2=Neptune')

    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: 'Earth' })).toHaveLength(2)
    })

    const earthLinks = screen.getAllByRole('link', { name: 'Earth' })
    const neptuneLinks = screen.getAllByRole('link', { name: 'Neptune' })

    expect(earthLinks[0]).toHaveAttribute('href', '/planets/Earth')
    expect(neptuneLinks[0]).toHaveAttribute('href', '/planets/Neptune')

    await user.click(earthLinks[0])
    expect(
      await screen.findByRole('heading', { name: 'Planet Detail: Earth' })
    ).toBeInTheDocument()
  })
})
