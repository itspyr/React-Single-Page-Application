import axios from 'axios'

// Turns an error from an API call into a message we can show the user (US-08, US-15).
export function getApiErrorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        if (!err.response) {
            return "We couldn't reach the planet database. Check your internet connection and try again."
        }

        const status = err.response.status
        if (status === 400) {
            return "The planet database couldn't understand that search. Try a different planet name."
        }
        if (status === 401 || status === 403) {
            return 'The planet database rejected our API key. Check VITE_API_KEY in your .env file.'
        }
        if (status === 429) {
            return 'Too many searches in a short time. Wait a moment and try again.'
        }
        if (status >= 500) {
            return 'The planet database is having trouble right now. Try again in a few minutes.'
        }
    }

    return 'Something went wrong while loading planets. Please try again.'
}
