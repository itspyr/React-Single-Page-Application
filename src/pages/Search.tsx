import SearchBar from "../components/SearchBar.tsx";
import './Search.css'
import {useNavigate} from "react-router-dom";
import { planetPath } from "../utils/navigation";

function Search() {
    const navigate = useNavigate()

    // Enter / Search: go to the results list (it jumps to the planet page if the name is exact)
    function handleSearch(query: string) {
        navigate(`/results?name=${encodeURIComponent(query)}`, { state: { from: '/search' } })
    }

    // picked from the dropdown: skip the list, go straight to that planet
    // (state tells the planet page its back link should say "Back to search")
    function handleSelectPlanet(name: string) {
        navigate(planetPath(name), { state: { from: '/search' } })
    }

    /* background layout for search page */
    return (
        <main className="search-page">
            <div className="shooting-stars" aria-hidden="true">
                <span className="shooting-star"></span>
                <span className="shooting-star"></span>
                <span className="shooting-star"></span>
                <span className="shooting-star"></span>
            </div>
            <h1>PLANETDEX</h1>
            <p className="tagline">Light-years away. One search closer...</p>
            <SearchBar onSearch={handleSearch} onSelectPlanet={handleSelectPlanet} />
        </main>
    )
}

export default Search