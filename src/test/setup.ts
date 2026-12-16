// Runs before every test file.

// adds extra checks like expect(element).toBeInTheDocument()
import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// wipe whatever the last test rendered, so tests don't affect each other
afterEach(() => {
    cleanup()
})

if (!window.crypto?.subtle && globalThis.crypto?.subtle) {
    Object.defineProperty(window, 'crypto', {
        value: globalThis.crypto,
        configurable: true,
    })
}
