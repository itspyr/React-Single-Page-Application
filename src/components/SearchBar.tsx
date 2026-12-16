import {type FormEvent, useEffect, useState} from 'react'
import {searchPlanetsByName} from '../services/planetService.ts'

// declaring props type
type SearchBarProps = {
    onSearch: (query: string) => void
    placeholder?: string
    buttonText?: string
    clearOnSelect?: boolean
    initialValue?: string // text to start the box with (results page shows the last search)
}

function SearchBar({
                       onSearch,
                       placeholder = "Search planets...",
                       buttonText = "Search",
                       clearOnSelect = false,
                       initialValue = "",
                   }: SearchBarProps) {
    const [searchText, setSearchText] = useState(initialValue)
    const [suggestions, setSuggestions] = useState<string[]>([])
    const [error, setError] = useState('')   // validation message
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
    }, [searchText, showSuggestions])

    // clicking a suggestion
    function handleSelect(name: string) {
        setShowSuggestions(false)
        setError('')
        setSuggestions([])
        setSearchText(clearOnSelect ? "" : name)
        onSearch(name)
    }

    // pressing Enter / clicking the button
    async function handleSubmit(e: FormEvent) {
        e.preventDefault()   // always first

        // empty box
        if (searchText.trim() === '') {
            setError('Type a planet name first')
            return
        }

        // ask the API if anything matches and error code for it
        let results
        try {
            results = await searchPlanetsByName(searchText)
        } catch {
            setError("Couldn't search right now. Check the name and try again")
            return
        }

        const exactMatch = results.some(
            (planet: { name: string }) =>
                planet.name.toLowerCase() === searchText.trim().toLowerCase()
        )

        if (!exactMatch) {
            setError(`No planet found with the name "${searchText}". Pick one from the suggestions`)
            return
        }

        // valid
        setShowSuggestions(false)
        setError('')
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
                    onChange={(e) => {
                        const value = e.target.value
                        setSearchText(value)
                        setShowSuggestions(true)
                        setError('')   // clear old error when typing
                        if (value.trim() === '') {
                            setSuggestions([])
                        }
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