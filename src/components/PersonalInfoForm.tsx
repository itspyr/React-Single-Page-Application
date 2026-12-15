import { type FormEvent, useState } from "react";

type PersonalInfoFormProps = {
    name: string;
    username: string;
    email: string;
    onSave: (data: { name: string; username: string; email: string }) => void | Promise<void>;
};

function PersonalInfoForm({ name, username, email, onSave }: PersonalInfoFormProps) {
    const [nameText, setNameText] = useState(name);
    const [usernameText, setUsernameText] = useState(username);
    const [emailText, setEmailText] = useState(email);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        const newName = nameText.trim();
        const newUsername = usernameText.trim();
        const newEmail = emailText.trim();

        if (!newName) {
            setMessage({ ok: false, text: "Please enter your name." });
            return;
        }
        if (!/^[A-Za-z0-9_.]{3,20}$/.test(newUsername)) {
            setMessage({
                ok: false,
                text: "Usernames need 3–20 letters, numbers, dots or underscores, with no spaces.",
            });
            return;
        }
        if (!/^\S+@\S+\.\S+$/.test(newEmail)) {
            setMessage({ ok: false, text: "Please enter a valid email address." });
            return;
        }

        setSaving(true);
        setMessage(null);
        try {
            await onSave({ name: newName, username: newUsername, email: newEmail });
            setMessage({ ok: true, text: "Your details were saved." });
        } catch (err) {
            setMessage({ ok: false, text: err instanceof Error ? err.message : "Couldn't save. Try again." });
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="profile-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="profile-name">Name</label>
            <input
                id="profile-name"
                type="text"
                value={nameText}
                onChange={(e) => setNameText(e.target.value)}
                autoComplete="name"
            />

            <label htmlFor="profile-username">Username</label>
            <input
                id="profile-username"
                type="text"
                value={usernameText}
                onChange={(e) => setUsernameText(e.target.value)}
                autoComplete="username"
            />

            <label htmlFor="profile-email">Email</label>
            <input
                id="profile-email"
                type="email"
                value={emailText}
                onChange={(e) => setEmailText(e.target.value)}
                autoComplete="email"
            />

            {message && (
                <p className={`profile-msg ${message.ok ? "is-ok" : "is-error"}`} role="status">
                    {message.text}
                </p>
            )}

            <button type="submit" className="profile-btn" disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
            </button>
        </form>
    );
}

export default PersonalInfoForm;