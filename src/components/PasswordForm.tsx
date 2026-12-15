import { type FormEvent, useState } from "react";

type PasswordFormProps = {
    onSave: (data: { currentPassword: string; newPassword: string }) => void | Promise<void>;
};

const MIN_LENGTH = 8;

function PasswordForm({ onSave }: PasswordFormProps) {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();

        if (!currentPassword) {
            setMessage({ ok: false, text: "Please enter your current password." });
            return;
        }
        if (newPassword.length < MIN_LENGTH) {
            setMessage({ ok: false, text: `Your new password needs at least ${MIN_LENGTH} characters.` });
            return;
        }
        if (newPassword !== confirmPassword) {
            setMessage({ ok: false, text: "The new passwords don't match." });
            return;
        }
        if (newPassword === currentPassword) {
            setMessage({ ok: false, text: "Your new password must be different from the current one." });
            return;
        }

        setSaving(true);
        setMessage(null);
        try {
            await onSave({ currentPassword, newPassword });
            setMessage({ ok: true, text: "Your password was updated." });
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (err) {
            setMessage({ ok: false, text: err instanceof Error ? err.message : "Couldn't update. Try again." });
        } finally {
            setSaving(false);
        }
    }

    const inputType = showPasswords ? "text" : "password";

    return (
        <form className="profile-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="profile-current-pw">Current password</label>
            <input
                id="profile-current-pw"
                type={inputType}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
            />

            <label htmlFor="profile-new-pw">New password</label>
            <input
                id="profile-new-pw"
                type={inputType}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={`Minimum ${MIN_LENGTH} characters`}
                autoComplete="new-password"
            />

            <label htmlFor="profile-confirm-pw">Confirm new password</label>
            <input
                id="profile-confirm-pw"
                type={inputType}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
            />

            <label className="profile-check">
                <input
                    type="checkbox"
                    checked={showPasswords}
                    onChange={(e) => setShowPasswords(e.target.checked)}
                />
                Show passwords
            </label>

            {message && (
                <p className={`profile-msg ${message.ok ? "is-ok" : "is-error"}`} role="status">
                    {message.text}
                </p>
            )}

            <button type="submit" className="profile-btn" disabled={saving}>
                {saving ? "Updating…" : "Update password"}
            </button>
        </form>
    );
}

export default PasswordForm;