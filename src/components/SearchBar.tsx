import {type FormEvent, useEffect, useState} from 'react'
import {searchPlanetsByName} from '../services/planetService.ts'

// declaring props type
type SearchBarProps = {
    onSearch: (query: string) => void
    placeholder?: string
    buttonText?: string
    clearOnSelect?: boolean
}

// destructure goes on here
function SearchBar({
    onSearch,
    placeholder = "Search planets...",
    buttonText = "Search",
    clearOnSelect = false,
}: SearchBarProps) {
    const [searchText, setSearchText] = useState("")
    const [suggestions, setSuggestions] = useState<string[]>([])

    useEffect(() => {
        if (searchText.trim() === '') return

        let cancelled = false
        const controller = new AbortController()

        const timer = setTimeout(async () => {
            try {
                const data = await searchPlanetsByName(searchText, controller.signal)
                if (cancelled) return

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
            } catch {
                if (!cancelled) {
                    setSuggestions([])
                }
            }
        }, 300)

        return () => {
            cancelled = true
            controller.abort()
            clearTimeout(timer)
        }
    }, [searchText])

    function handleSelect(name: string) {
        setSuggestions([])
        setSearchText(clearOnSelect ? "" : name)
        onSearch(name)
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setSuggestions([])
        onSearch(searchText)
        if (clearOnSelect) {
            setSearchText("")
        }
    }

    return (
        <div className="search-wrapper">
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder={placeholder}
                    value={searchText}
                    // when the text changes in the search bar, take whats in box and save it to state
                    onChange={(e) => {
                        const value = e.target.value
                        setSearchText(value)
                        if (value.trim() === '') {
                            setSuggestions([])
                        }
                    }}
                />
                <button type="submit">{buttonText}</button>
            </form>

            {searchText && suggestions.length > 0 && (
                <ul className="suggestions">
                    {suggestions.map((name) => (
                        <li key={name} onClick={() => handleSelect(name)}>{name}</li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export default SearchBar
