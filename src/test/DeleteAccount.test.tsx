// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DeleteAccount from "../components/DeleteAccount";

// clear the screen after each test, so tests don't affect each other
afterEach(() => cleanup());

describe("DeleteAccount", () => {
    it("the first click shows the confirm box, and it doesn't delete right away", async () => {
        const onDelete = vi.fn();
        render(<DeleteAccount onDelete={onDelete} onDeleted={vi.fn()} />);

        await userEvent.click(screen.getByRole("button", { name: "Delete my account" }));

        expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
        expect(onDelete).not.toHaveBeenCalled();
    });
});