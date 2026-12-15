import SearchBar from "../components/SearchBar.tsx";
import './Search.css'
import {useNavigate} from "react-router-dom";

function Search() {
    const navigate = useNavigate()

    function handleSearch(query: string) {
        navigate(`/results?name=${encodeURIComponent(query)}`)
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
            <SearchBar onSearch={handleSearch} />
        </main>
    )
}

export default Search