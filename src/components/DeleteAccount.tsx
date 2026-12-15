import { useState } from "react";

type DeleteAccountProps = {
    onDelete: () => void | Promise<void>;
    onDeleted: () => void;
};

function DeleteAccount({ onDelete, onDeleted }: DeleteAccountProps) {
    const [confirming, setConfirming] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    async function handleConfirmDelete() {
        setDeleting(true);
        setError("");
        try {
            await onDelete();
            onDeleted();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Couldn't delete your account. Try again.");
            setDeleting(false);
        }
    }

    if (!confirming) {
        return (
            <div className="profile-form">
                <p>
                    Deleting your account permanently removes your profile and your favorite
                    planets. This can't be undone.
                </p>
                <button
                    type="button"
                    className="profile-btn profile-btn-danger"
                    onClick={() => setConfirming(true)}
                >
                    Delete my account
                </button>
            </div>
        );
    }

    return (
        <div className="profile-confirm" role="alertdialog" aria-labelledby="profile-confirm-title">
            <p id="profile-confirm-title" className="profile-confirm-title">
                Are you sure you want to delete your account?
            </p>
            <p>You'll be signed out and taken back to the login page.</p>

            {error && <p className="profile-msg is-error" role="status">{error}</p>}

            <div className="profile-confirm-actions">
                <button
                    type="button"
                    className="profile-btn profile-btn-quiet"
                    onClick={() => setConfirming(false)}
                    disabled={deleting}
                >
                    Cancel
                </button>
                <button
                    type="button"
                    className="profile-btn profile-btn-danger"
                    onClick={handleConfirmDelete}
                    disabled={deleting}
                >
                    {deleting ? "Deleting…" : "Yes, delete it"}
                </button>
            </div>
        </div>
    );
}

export default DeleteAccount;