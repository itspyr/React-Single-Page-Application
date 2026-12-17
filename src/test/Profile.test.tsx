// @vitest-environment jsdom
// adds toBeInTheDocument(), toHaveValue() and the other DOM checks to expect()
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Profile, { ProfilePage } from "../pages/Profile";
import * as authService from "../services/authService";

// Pretend someone is logged in
const logout = vi.fn();
vi.mock("../hooks/useAuth", () => ({
    useAuth: () => ({ user: { username: "jane" }, logout }),
}));

// Replace the account functions with fakes we can check
vi.mock("../services/authService", () => ({
    getUserDetails: vi.fn(),
    updateUserDetails: vi.fn(),
    changeUserPasscode: vi.fn(),
    deleteUser: vi.fn(),
}));

// shows a page at /profile, with a stand-in login page at /login
function renderAtProfile(page: React.ReactNode) {
    render(
        <MemoryRouter initialEntries={["/profile"]}>
            <Routes>
                <Route path="/profile" element={page} />
                <Route path="/login" element={<h1>Login page</h1>} />
            </Routes>
        </MemoryRouter>
    );
}

// the planets shown in the Favorites panel
function favoritePlanets() {
    const list = document.querySelector(".profile-fav-list") as HTMLElement;
    return within(list).getAllByRole("listitem");
}

// the "★ Favorites (n)" button in the sidebar
function favoritesButton() {
    return screen.getByRole("button", { name: /Favorites \(\d+\)/ });
}

beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authService.getUserDetails).mockReturnValue({
        username: "jane",
        name: "Jane Doe",
        email: "jane@example.com",
    });
});

// clear the screen after each test, so tests don't affect each other
afterEach(() => cleanup());

describe("Personal info", () => {
    it("saving trims extra spaces and updates the name and username on the page", async () => {
        renderAtProfile(<Profile />);

        await userEvent.click(screen.getByRole("button", { name: "Personal information" }));
        await userEvent.clear(screen.getByLabelText("Name"));
        await userEvent.type(screen.getByLabelText("Name"), "   Jane Star   ");
        await userEvent.clear(screen.getByLabelText("Username"));
        await userEvent.type(screen.getByLabelText("Username"), "  janestar  ");
        await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

        // saved without the extra spaces
        expect(authService.updateUserDetails).toHaveBeenCalledWith("jane", {
            name: "Jane Star",
            username: "janestar",
            email: "jane@example.com",
        });

        // the profile picture's initials use the new name
        expect(await screen.findByText("JS")).toBeInTheDocument();

        // leave the section and come back: the form shows the new, trimmed values
        await userEvent.click(favoritesButton());
        await userEvent.click(screen.getByRole("button", { name: "Personal information" }));
        expect(screen.getByLabelText("Name")).toHaveValue("Jane Star");
        expect(screen.getByLabelText("Username")).toHaveValue("janestar");
    });
});

describe("Favorites", () => {
    const planets = [
        { id: "mars", name: "Mars" },
        { id: "saturn", name: "Saturn" },
        { id: "neptune", name: "Neptune" },
    ];

    it("the count in the sidebar matches the list, like 'Favorites (3)'", async () => {
        renderAtProfile(<ProfilePage favorites={planets} />);

        expect(favoritesButton()).toHaveTextContent("Favorites (3)");

        await userEvent.click(favoritesButton());
        expect(favoritePlanets()).toHaveLength(3);
    });

    it("clicking Remove takes that planet off the list and the count goes down", async () => {
        renderAtProfile(<ProfilePage favorites={planets} />);

        await userEvent.click(favoritesButton());
        await userEvent.click(screen.getByRole("button", { name: "Remove Saturn from favorites" }));

        expect(screen.queryByText("Saturn")).not.toBeInTheDocument();
        expect(favoritePlanets()).toHaveLength(2);
        expect(favoritesButton()).toHaveTextContent("Favorites (2)");
    });
});

describe("Delete account", () => {
    it("confirming logs out and sends you to /login", async () => {
        renderAtProfile(<Profile />);

        await userEvent.click(screen.getByRole("button", { name: "Delete account" }));
        await userEvent.click(screen.getByRole("button", { name: "Delete my account" }));
        await userEvent.click(screen.getByRole("button", { name: "Yes, delete it" }));

        expect(authService.deleteUser).toHaveBeenCalledWith("jane");
        expect(logout).toHaveBeenCalled();
        expect(await screen.findByRole("heading", { name: "Login page" })).toBeInTheDocument();
    });
});