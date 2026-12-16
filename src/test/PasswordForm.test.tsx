// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PasswordForm from "../components/PasswordForm";

// fills in the three password boxes and clicks Update password
async function submit(current: string, newPassword: string, confirm: string) {
    if (current) await userEvent.type(screen.getByLabelText("Current password"), current);
    if (newPassword) await userEvent.type(screen.getByLabelText("New password"), newPassword);
    if (confirm) await userEvent.type(screen.getByLabelText("Confirm new password"), confirm);
    await userEvent.click(screen.getByRole("button", { name: "Update password" }));
}

// clear the screen after each test, so tests don't affect each other
afterEach(() => cleanup());

describe("PasswordForm", () => {
    it("valid input shows 'Your password was updated' and clears the boxes", async () => {
        const onSave = vi.fn();
        render(<PasswordForm onSave={onSave} />);

        await submit("oldpass123", "newpass456", "newpass456");

        expect(onSave).toHaveBeenCalledWith({ currentPassword: "oldpass123", newPassword: "newpass456" });
        expect(await screen.findByText("Your password was updated.")).toBeInTheDocument();
        expect(screen.getByLabelText("Current password")).toHaveValue("");
        expect(screen.getByLabelText("New password")).toHaveValue("");
    });

    it("empty current password shows 'Please enter your current password'", async () => {
        const onSave = vi.fn();
        render(<PasswordForm onSave={onSave} />);

        await submit("", "newpass456", "newpass456");

        expect(screen.getByText(/Please enter your current password/)).toBeInTheDocument();
        expect(onSave).not.toHaveBeenCalled();
    });

    it("a new password that's too short shows the minimum-length message", async () => {
        const onSave = vi.fn();
        render(<PasswordForm onSave={onSave} />);

        await submit("oldpass123", "short", "short");

        expect(screen.getByText("Your new password needs at least 8 characters.")).toBeInTheDocument();
        expect(onSave).not.toHaveBeenCalled();
    });

    it("new and confirm don't match shows 'The new passwords don't match'", async () => {
        const onSave = vi.fn();
        render(<PasswordForm onSave={onSave} />);

        await submit("oldpass123", "newpass456", "different1");

        expect(screen.getByText("The new passwords don't match.")).toBeInTheDocument();
        expect(onSave).not.toHaveBeenCalled();
    });

    it("new password same as current shows 'must be different'", async () => {
        const onSave = vi.fn();
        render(<PasswordForm onSave={onSave} />);

        await submit("oldpass123", "oldpass123", "oldpass123");

        expect(screen.getByText(/must be different/i)).toBeInTheDocument();
        expect(onSave).not.toHaveBeenCalled();
    });
});