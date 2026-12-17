import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css";
import PersonalInfoForm from "../components/PersonalInfoForm";
import PasswordForm from "../components/PasswordForm";
import DeleteAccount from "../components/DeleteAccount";
import FavoritesList, { type FavoritePlanet } from "../components/FavoritesList";
import { useAuth } from "../hooks/useAuth";
import {
    changeUserPasscode,
    deleteUser,
    getUserDetails,
    updateUserDetails,
} from "../services/authService";
import { getFavorites, removeFavorite } from "../services/favoritesService";
import { planetPath } from "../utils/navigation";

export type { FavoritePlanet };

// every function below is optional: leave one out and the page just updates itself on screen
type ProfilePageProps = {
    userName?: string;
    username?: string;
    email?: string;
    avatarUrl?: string;
    bannerImageUrl?: string;
    bannerTitle?: string;
    favorites?: FavoritePlanet[];
    // where to go after the account is deleted
    loginPath?: string;

    onAvatarChange?: (file: File) => void;
    onBannerChange?: (file: File) => void;
    onSelectFavorite?: (planet: FavoritePlanet) => void;
    onRemoveFavorite?: (planet: FavoritePlanet) => void | Promise<void>;
    onUpdateProfile?: (data: { name: string; username: string; email: string }) => void | Promise<void>;
    onChangePassword?: (data: { currentPassword: string; newPassword: string }) => void | Promise<void>;
    onDeleteAccount?: () => void | Promise<void>;
};

type SectionId = "favorites" | "personal" | "password" | "delete";

const SECTIONS: { id: SectionId; label: string }[] = [
    { id: "favorites", label: "Favorites" },
    { id: "personal", label: "Personal information" },
    { id: "password", label: "Password & security" },
    { id: "delete", label: "Delete account" },
];
// turns names into initials
function getInitials(name: string) {
    return name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

export function ProfilePage({userName = "Your name", username = "", email = "", avatarUrl, bannerImageUrl,
                                bannerTitle = "PlanetDex Profile", favorites = [], loginPath = "/login", onAvatarChange,
                                onBannerChange, onSelectFavorite, onRemoveFavorite, onUpdateProfile, onChangePassword,
                                onDeleteAccount,}: ProfilePageProps) {
    const navigate = useNavigate();
    const [activeId, setActiveId] = useState<SectionId | null>(null);

    // what's shown on screen they start as the props and changes as the user edits
    const [name, setName] = useState(userName);
    const [userUsername, setUserUsername] = useState(username);
    const [userEmail, setUserEmail] = useState(email);
    const [favoriteList, setFavoriteList] = useState(favorites);
    const [avatar, setAvatar] = useState(avatarUrl);
    const [banner, setBanner] = useState(bannerImageUrl);

    // hidden file inputs, opened when the picture or banner is clicked
    const avatarInput = useRef<HTMLInputElement>(null);
    const bannerInput = useRef<HTMLInputElement>(null);

    // This frees the memory used by a local image when it is replaced
    useEffect(() => {
        return () => {
            if (avatar?.startsWith("blob:")) URL.revokeObjectURL(avatar);
        };
    }, [avatar]);
    useEffect(() => {
        return () => {
            if (banner?.startsWith("blob:")) URL.revokeObjectURL(banner);
        };
    }, [banner]);

    function handleImagePicked(
        e: React.ChangeEvent<HTMLInputElement>,
        setImage: (url: string) => void,
        onChange?: (file: File) => void
    ) {
        const file = e.target.files?.[0];
        e.target.value = ""; // lets the user pick the same file again later
        if (!file || !file.type.startsWith("image/")) return;
        setImage(URL.createObjectURL(file));
        onChange?.(file);
    }

    async function handleUpdateProfile(data: { name: string; username: string; email: string }) {
        await onUpdateProfile?.(data);
        setName(data.name);
        setUserUsername(data.username);
        setUserEmail(data.email);
    }

    async function handleChangePassword(data: { currentPassword: string; newPassword: string }) {
        await onChangePassword?.(data);
    }

    async function handleRemoveFavorite(planet: FavoritePlanet) {
        setFavoriteList((list) => list.filter((p) => p.id !== planet.id));
        try {
            await onRemoveFavorite?.(planet);
        } catch {
            // saving failed, so put the planet back
            setFavoriteList((list) => [...list, planet]);
        }
    }

    async function handleDeleteAccount() {
        await onDeleteAccount?.();
    }

    function goToLogin() {
        navigate(loginPath, { replace: true });
    }

    function renderSection(id: SectionId) {
        switch (id) {
            case "favorites":
                return (
                    <FavoritesList
                        favorites={favoriteList}
                        onSelect={onSelectFavorite}
                        onRemove={handleRemoveFavorite}
                    />
                );
            case "personal":
                return (
                    <PersonalInfoForm
                        name={name}
                        username={userUsername}
                        email={userEmail}
                        onSave={handleUpdateProfile}
                    />
                );
            case "password":
                return <PasswordForm onSave={handleChangePassword} />;
            case "delete":
                return <DeleteAccount onDelete={handleDeleteAccount} onDeleted={goToLogin} />;
        }
    }

    const activeSection = SECTIONS.find((s) => s.id === activeId);

    return (
        <div className="profile">
            <header
                className="profile-banner"
                style={banner ? { backgroundImage: `url(${banner})` } : undefined}
            >
                {!banner && <h1>{bannerTitle}</h1>}

                <button
                    type="button"
                    className="profile-banner-btn"
                    onClick={() => bannerInput.current?.click()}
                >
                    <span className="profile-edit-label">Change banner</span>
                </button>

                <button
                    type="button"
                    className="profile-avatar"
                    onClick={() => avatarInput.current?.click()}
                    aria-label={`Change ${name}'s profile picture`}
                >
                    {avatar ? <img src={avatar} alt="" /> : <span>{getInitials(name)}</span>}
                    <span className="profile-edit-label">Change photo</span>
                </button>

                <input
                    ref={bannerInput}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => handleImagePicked(e, setBanner, onBannerChange)}
                />
                <input
                    ref={avatarInput}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => handleImagePicked(e, setAvatar, onAvatarChange)}
                />
            </header>

            <main className="profile-body">
                <aside className="profile-sidebar">
                    <h2 style={{ color: "#0b1460" }} className="profile-sidebar-title">Manage your account</h2>
                    <ul className="profile-section-list">
                        {SECTIONS.map((section) => {
                            const isActive = section.id === activeId;
                            return (
                                <li key={section.id}>
                                    <button
                                        type="button"
                                        className={`profile-section-btn${isActive ? " is-active" : ""}`}
                                        aria-pressed={isActive}
                                        onClick={() => setActiveId(section.id)}
                                    >
                                        {section.id === "favorites" && (
                                            <span className="profile-star" aria-hidden="true">★ </span>
                                        )}
                                        {section.label}
                                        {section.id === "favorites" && ` (${favoriteList.length})`}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </aside>

                <section className="profile-detail" aria-live="polite">
                    {activeSection ? (
                        <div className="profile-detail-content">
                            <h2 style={{ color: "#0b1460" }}>{activeSection.id === "favorites" ? "Favorite planets" : activeSection.label}</h2>
                            {renderSection(activeSection.id)}
                        </div>
                    ) : (
                        <p className="profile-placeholder">
                            Edit individual parts of your account and receive more information in
                            this area.
                        </p>
                    )}
                </section>
            </main>
        </div>
    );
}

// This connects the page to the logged-in user.
function Profile() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState(user?.username ?? "");
    const details = getUserDetails(username);

    async function handleUpdateProfile(data: { name: string; username: string; email: string }) {
        updateUserDetails(username, data);
        setUsername(data.username);
    }

    async function handleChangePassword(data: { currentPassword: string; newPassword: string }) {
        await changeUserPasscode(username, data.currentPassword, data.newPassword);
    }

    async function handleDeleteAccount() {
        deleteUser(username);
        logout();
    }

    function handleRemoveFavorite(planet: FavoritePlanet) {
        removeFavorite(username, planet.id);
    }

    // opens the planet's page; its "Back" link returns to the profile
    function handleSelectFavorite(planet: FavoritePlanet) {
        navigate(planetPath(planet.name), { state: { from: "/profile" } });
    }

    return (
        <ProfilePage
            userName={details?.name ?? username}
            username={username}
            email={details?.email ?? ""}
            favorites={getFavorites(username)}
            onSelectFavorite={handleSelectFavorite}
            onRemoveFavorite={handleRemoveFavorite}
            onUpdateProfile={handleUpdateProfile}
            onChangePassword={handleChangePassword}
            onDeleteAccount={handleDeleteAccount}
        />
    );
}

export default Profile;