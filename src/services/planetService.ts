import axios from 'axios'


// // async means waiting is involved as API calls take time
// async function getPlanetByName(name: string) {
//     // sending a GET request to the URL provided then storing in 'response'
//     const response = await axios.get('https://api.api-ninjas.com/v1/planets'), {
//         // sets the search filters, in this case we are looking for the name
//         params: {name: name},
//         // sending API key along with the request
//         headers: {'X-Api-Key': import.meta.env.VITE_API_KEY},
//     })
//     // hands back the planet data
//     return response.data
// }

export async function getPlanets() {
    const response = await axios.get('https://api.api-ninjas.com/v1/planets', {
        params: {max_temperature: 200},
        headers: {'X-Api-Key': import.meta.env.VITE_API_KEY},
    })
    return response.data
}

export async function searchPlanetsByName(planetSearchedByUser: string) {
    const response = await axios.get('https://api.api-ninjas.com/v1/planets', {
        params: {name: planetSearchedByUser},
        headers: {'X-Api-Key': import.meta.env.VITE_API_KEY},
    })
    return response.data
}