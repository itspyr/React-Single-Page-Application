// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";

// Control whether someone is logged in for each test
const auth = { user: null as { username: string } | null, isAuthenticated: false };
vi.mock("../hooks/useAuth", () => ({
    useAuth: () => auth,
}));

// the route setup, with simple stand-in pages
function visitProfile() {
    render(
        <MemoryRouter initialEntries={["/profile"]}>
            <Routes>
                <Route path="/login" element={<h1>Login page</h1>} />
                <Route element={<ProtectedRoute />}>
                    <Route path="/profile" element={<h1>Profile page</h1>} />
                </Route>
            </Routes>
        </MemoryRouter>
    );
}

// clear the screen after each test, so tests don't affect each other
afterEach(() => cleanup());

describe("ProtectedRoute", () => {
    it("not logged in → sent to /login", () => {
        auth.user = null;
        auth.isAuthenticated = false;

        visitProfile();

        expect(screen.getByRole("heading", { name: "Login page" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Profile page" })).not.toBeInTheDocument();
    });
});