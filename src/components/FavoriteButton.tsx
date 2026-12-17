import { useContext, useState, type MouseEvent } from 'react'
import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import { AuthContext } from '../context/AuthContext'
import { addFavorite, getFavorites } from '../services/favoritesService'
import './FavoriteButton.css'

type FavoriteButtonProps = {
    planetName: string
    className?: string // extra class so each page can place the star where it wants
}

// Star that adds the planet to the logged-in user's favorites, or removes it if it's already there.
function FavoriteButton({ planetName, className = '' }: FavoriteButtonProps) {
    // read the context directly (not useAuth) so the button just hides when there's no
    // AuthProvider, e.g. in tests that render a page on its own
    const username = useContext(AuthContext)?.user?.username ?? ''
    const [isFavorite, setIsFavorite] = useState(() =>
        getFavorites(username).some((p) => p.id === planetName)
    )

    if (!username) return null

    function handleClick(e: MouseEvent<HTMLButtonElement>) {
        // stops clicking the star from opening the planet page when clicked
        e.stopPropagation()
        e.preventDefault()
        setIsFavorite(addFavorite(username, { id: planetName, name: planetName }))
    }

    return (
        <button
            type="button"
            className={`favorite-btn${isFavorite ? ' is-favorite' : ''} ${className}`.trim()}
            onClick={handleClick}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? `Remove ${planetName} from favorites` : `Add ${planetName} to favorites`}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
            {isFavorite ? <StarIcon /> : <StarBorderIcon />}
        </button>
    )
}

export default FavoriteButton
