import SearchBar from "../components/SearchBar.tsx";
import './Search.css'
import {useNavigate} from "react-router-dom";

function Search() {
    const navigate = useNavigate()

    function handleSearch(query: string) {
        navigate(`/results?name=${encodeURIComponent(query)}`)
    }

    return (
        <main className="search-page">
            <h1>PLANETDEX</h1>
            <p className="tagline">Light-years away. One search closer...</p>
            <SearchBar onSearch={handleSearch} />
        </main>
    )
}

export default Search