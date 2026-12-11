import {type FormEvent, useEffect, useState} from 'react'
import {searchPlanetsByName} from '../services/planetService.ts'

// declaring props type
type SearchBarProps = {
    onSearch: (query: string) => void
}

// destructure goes on here
function SearchBar({ onSearch }: SearchBarProps) {
    const [searchText, setSearchText] = useState("")
    const [lastSearch, setLastSearch] = useState("")
    const [suggestions, setSuggestions] = useState<string[]>([])

    useEffect(() => {
        if (searchText.trim() === '') return

        const timer = setTimeout(async () => {
            const data = await searchPlanetsByName(searchText)
            const names = data.map((planet: { name: string }) => planet.name)

            if (searchText.trim().length === 1) {
                setSuggestions(names)
            } else {
                setSuggestions(
                    names.filter((name: string) =>
                        name.toLowerCase().startsWith(searchText.toLowerCase())
                    )
                )
            }
        }, 300)

        return () => clearTimeout(timer)
    }, [searchText])
    console.log(suggestions)

    function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setLastSearch(searchText)
        onSearch(searchText)
    }

    return (
        <div className="search-wrapper">
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Search planets..."
                    value={searchText}
                    // when the text changes in the search bar, take whats in box and save it to state
                    onChange={(e) => setSearchText(e.target.value)}
                />
                <button type="submit">Search</button>
            </form>

            {searchText && suggestions.length > 0 && (
                <ul className="suggestions">
                    {suggestions.map((name) => (
                        <li key={name}>{name}</li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export default SearchBar
