export type FavoritePlanet = {
    id: string;
    name: string;
};

type FavoritesListProps = {
    favorites: FavoritePlanet[];
    onSelect?: (planet: FavoritePlanet) => void;
    onRemove: (planet: FavoritePlanet) => void;
};

function FavoritesList({ favorites, onSelect, onRemove }: FavoritesListProps) {
    if (favorites.length === 0) {
        return <p>You haven't favorited any planets yet. Star a planet on the search page to add it here.</p>;
    }

    return (
        <ul className="profile-fav-list">
            {favorites.map((planet) => (
                <li key={planet.id}>
                    <button type="button" className="profile-fav-name" onClick={() => onSelect?.(planet)}>
                        <span className="profile-star" aria-hidden="true">★</span> {planet.name}
                    </button>
                    <button
                        type="button"
                        className="profile-fav-remove"
                        onClick={() => onRemove(planet)}
                        aria-label={`Remove ${planet.name} from favorites`}
                    >
                        Remove
                    </button>
                </li>
            ))}
        </ul>
    );
}

export default FavoritesList;