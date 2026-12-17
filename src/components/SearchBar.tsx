import { type FormEvent, useEffect, useState } from 'react'
import { searchPlanetsByName } from '../services/planetService.ts'
import { matchPlanets } from '../utils/planetFormat'

type SearchBarProps = {
    onSearch: (query: string) => void          // Enter / Search button
    onSelectPlanet?: (name: string) => void    // clicking a suggestion (falls back to onSearch if not given)
    placeholder?: string
    buttonText?: string
    clearOnSelect?: boolean
    initialValue?: string // text to start the box with (results page shows the last search)
}

function SearchBar({
    onSearch,
    onSelectPlanet,
    placeholder = "Search planets...",
    buttonText = "Search",
    clearOnSelect = false,
    initialValue = "",
}: SearchBarProps) {
    const [searchText, setSearchText] = useState(initialValue)
    const [suggestions, setSuggestions] = useState<string[]>([])
    const [error, setError] = useState('') // "type something first" message
    // only fetch/show suggestions while the user is actually typing
    // (so a pre-filled box on the results page doesn't pop open a dropdown)
    const [showSuggestions, setShowSuggestions] = useState(false)

    // autocomplete: fetch suggestions after the user stops typing
    useEffect(() => {
        if (searchText.trim() === '' || !showSuggestions) return

        let cancelled = false
        const controller = new AbortController()

        const timer = setTimeout(async () => {
            try {
                const data = await searchPlanetsByName(searchText, controller.signal)
                if (cancelled) return
                // same rule as the results list: 1 letter = contains, 2+ = starts with
                setSuggestions(matchPlanets(data, searchText).map((planet) => planet.name))
            } catch {
                if (!cancelled) setSuggestions([])
            }
        }, 300)

        return () => {
            cancelled = true
            controller.abort()
            clearTimeout(timer)
        }
    }, [searchText, showSuggestions])

    // clicking a suggestion: that exact planet was picked
    function handleSelect(name: string) {
        setShowSuggestions(false)
        setSuggestions([])
        setError('')
        setSearchText(clearOnSelect ? "" : name)
        if (onSelectPlanet) onSelectPlanet(name)
        else onSearch(name)
    }

    // pressing Enter / clicking the button: any text is allowed, the results page sorts it out
    function handleSubmit(e: FormEvent) {
        e.preventDefault() // always first

        const query = searchText.trim()
        if (query === '') {
            setError('Type a planet name first')
            return
        }

        setShowSuggestions(false)
        setSuggestions([])
        setError('')
        onSearch(query)
        if (clearOnSelect) setSearchText("")
    }

    return (
        <div className="search-wrapper">
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder={placeholder}
                    value={searchText}
                    onChange={(e) => {
                        const value = e.target.value
                        setSearchText(value)
                        setShowSuggestions(true)
                        setError('') // clear old error when typing
                        if (value.trim() === '') setSuggestions([])
                    }}
                />
                <button type="submit">{buttonText}</button>
            </form>

            {error && <p className="search-error">{error}</p>}

            {showSuggestions && searchText && suggestions.length > 0 && (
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
