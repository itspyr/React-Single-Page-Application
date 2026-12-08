import {type FormEvent, useState} from 'react'

// declaring props type
type SearchBarProps = {
    onSearch: (query: string) => void
}

// destructure goes on here
function SearchBar({ onSearch }: SearchBarProps) {
    const [searchText, setSearchText] = useState("")
    const [lastSearch, setLastSearch] = useState("")

    function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setLastSearch(searchText)
        onSearch(searchText)
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Search planets..."
                value={searchText}
                // when the text changes in the search bar, take whats in box and save it to state
                onChange={(e) => setSearchText(e.target.value)}
            />
            <button type="submit">Search</button>
            <p>You searched: {lastSearch}</p>
        </form>
    )
}

export default SearchBar
