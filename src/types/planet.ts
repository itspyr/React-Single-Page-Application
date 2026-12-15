// One planet as the API Ninjas Planets endpoint returns it.
// Any field can be missing when the API has no data for that planet.
export type Planet = {
  name: string
  mass?: number // in Jupiter masses
  radius?: number // in Jupiter radii
  period?: number // orbital period, in Earth days
  semi_major_axis?: number // average distance from its star, in AU
  temperature?: number // average surface temperature, in Kelvin
  distance_light_year?: number // distance from Earth, in light-years
  host_star_mass?: number // in solar masses
  host_star_temperature?: number // in Kelvin
}
