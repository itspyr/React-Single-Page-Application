import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { AuthProvider } from '../context/AuthProvider'

function renderApp(initialPath = '/login') {
  // Render the app with routing and auth state to exercise the real login flow.
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('Auth & ProtectedRoute', () => {
  beforeEach(() => {
    // Start each test with a clean session and no saved accounts.
    localStorage.clear()
  })

  it('redirects logged-out users on protected routes to /login', () => {
    // Visiting a protected page without a login should send the user to login.
    renderApp('/compare')

    expect(
      screen.getByRole('heading', { name: /planetdex login/i })
    ).toBeInTheDocument()
  })

  it('validates bad login input and shows errors for wrong credentials', async () => {
    // Check required fields, minimum lengths, and an unknown username/passcode.
    const user = userEvent.setup()
    renderApp('/login')

    await user.click(screen.getByRole('button', { name: /^login$/i }))
    expect(screen.getByRole('alert')).toHaveTextContent('Username is required.')

    await user.type(screen.getByLabelText(/username/i), 'ab')
    await user.click(screen.getByRole('button', { name: /^login$/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Username must be at least 3 characters.'
    )

    await user.clear(screen.getByLabelText(/username/i))
    await user.type(screen.getByLabelText(/username/i), 'rushil')
    await user.type(screen.getByLabelText(/passcode/i), '123')
    await user.click(screen.getByRole('button', { name: /^login$/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Passcode must be at least 6 characters.'
    )

    await user.clear(screen.getByLabelText(/passcode/i))
    await user.type(screen.getByLabelText(/passcode/i), 'wrongpass')
    await user.click(screen.getByRole('button', { name: /^login$/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid username or passcode.'
    )
  })

  it('logs in with valid credentials and keeps login saved after refresh', async () => {
    // Create an account, log out, log back in, and confirm the session survives remounting.
    const user = userEvent.setup()
    const firstRender = renderApp('/login')

    await user.click(screen.getByRole('button', { name: /create new account/i }))
    await user.type(screen.getByLabelText(/username/i), 'rushil')
    await user.type(screen.getByLabelText(/^passcode$/i), 'space123')
    await user.type(screen.getByLabelText(/confirm passcode/i), 'space123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => {
      expect(screen.getByText(/signed in as rushil/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /logout/i }))
    expect(
      await screen.findByRole('heading', { name: /planetdex login/i })
    ).toBeInTheDocument()

    await user.type(screen.getByLabelText(/username/i), 'rushil')
    await user.type(screen.getByLabelText(/^passcode$/i), 'space123')
    await user.click(screen.getByRole('button', { name: /^login$/i }))

    await waitFor(() => {
      expect(screen.getByText(/signed in as rushil/i)).toBeInTheDocument()
    })
    expect(localStorage.getItem('planetdex_session')).toContain('rushil')

    firstRender.unmount()

    renderApp('/compare')
    expect(
      screen.getByRole('heading', { name: /compare planets/i })
    ).toBeInTheDocument()
    expect(screen.getByText(/signed in as rushil/i)).toBeInTheDocument()
  })

  it('clears the session on logout', async () => {
    // Seed a session, log out, and verify both the UI and stored session are cleared.
    const user = userEvent.setup()
    localStorage.setItem(
      'planetdex_session',
      JSON.stringify({ username: 'rushil' })
    )

    renderApp('/')
    expect(screen.getByText(/signed in as rushil/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /logout/i }))

    expect(
      await screen.findByRole('heading', { name: /planetdex login/i })
    ).toBeInTheDocument()
    expect(localStorage.getItem('planetdex_session')).toBeNull()
  })

  it('redirects back to the requested protected route after login', async () => {
    // Opening a protected URL should return the user there after authentication.
    const user = userEvent.setup()
    const firstRender = renderApp('/login')

    await user.click(screen.getByRole('button', { name: /create new account/i }))
    await user.type(screen.getByLabelText(/username/i), 'rushil')
    await user.type(screen.getByLabelText(/^passcode$/i), 'space123')
    await user.type(screen.getByLabelText(/confirm passcode/i), 'space123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => {
      expect(screen.getByText(/signed in as rushil/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /logout/i }))
    firstRender.unmount()

    renderApp('/compare')
    expect(
      screen.getByRole('heading', { name: /planetdex login/i })
    ).toBeInTheDocument()

    await user.type(screen.getByLabelText(/username/i), 'rushil')
    await user.type(screen.getByLabelText(/^passcode$/i), 'space123')
    await user.click(screen.getByRole('button', { name: /^login$/i }))

    expect(
      await screen.findByRole('heading', { name: /compare planets/i })
    ).toBeInTheDocument()
  })

  it('validates mismatched passcodes and duplicate usernames during account creation', async () => {
    // Account creation should reject mismatched passcodes and reused usernames.
    const user = userEvent.setup()
    renderApp('/login')

    await user.click(screen.getByRole('button', { name: /create new account/i }))
    await user.type(screen.getByLabelText(/username/i), 'rushil')
    await user.type(screen.getByLabelText(/^passcode$/i), 'space123')
    await user.type(screen.getByLabelText(/confirm passcode/i), 'different1')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Passcodes do not match.'
    )

    await user.clear(screen.getByLabelText(/confirm passcode/i))
    await user.type(screen.getByLabelText(/confirm passcode/i), 'space123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => {
      expect(screen.getByText(/signed in as rushil/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /logout/i }))
    await user.click(
      await screen.findByRole('button', { name: /create new account/i })
    )
    await user.type(screen.getByLabelText(/username/i), 'rushil')
    await user.type(screen.getByLabelText(/^passcode$/i), 'another1')
    await user.type(screen.getByLabelText(/confirm passcode/i), 'another1')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'That username is already taken.'
    )
  })

  it('handles forgot passcode reset flow and rejects old passcode', async () => {
    // Resetting the passcode should replace it and reject the old one at login.
    const user = userEvent.setup()
    renderApp('/login')

    await user.click(screen.getByRole('button', { name: /create new account/i }))
    await user.type(screen.getByLabelText(/username/i), 'rushil')
    await user.type(screen.getByLabelText(/^passcode$/i), 'space123')
    await user.type(screen.getByLabelText(/confirm passcode/i), 'space123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => {
      expect(screen.getByText(/signed in as rushil/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /logout/i }))
    await user.click(
      await screen.findByRole('button', { name: /forgot passcode\?/i })
    )

    await user.type(screen.getByLabelText(/username/i), 'nobody')
    await user.type(screen.getByLabelText(/^new passcode$/i), 'newpass1')
    await user.type(screen.getByLabelText(/confirm passcode/i), 'newpass1')
    await user.click(screen.getByRole('button', { name: /update passcode/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No account found with that username.'
    )

    await user.clear(screen.getByLabelText(/username/i))
    await user.type(screen.getByLabelText(/username/i), 'rushil')
    await user.click(screen.getByRole('button', { name: /update passcode/i }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Passcode updated. You can now log in.'
    )

    await user.type(screen.getByLabelText(/^passcode$/i), 'space123')
    await user.click(screen.getByRole('button', { name: /^login$/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid username or passcode.'
    )

    await user.clear(screen.getByLabelText(/^passcode$/i))
    await user.type(screen.getByLabelText(/^passcode$/i), 'newpass1')
    await user.click(screen.getByRole('button', { name: /^login$/i }))

    await waitFor(() => {
      expect(screen.getByText(/signed in as rushil/i)).toBeInTheDocument()
    })
  })

  it('stores salted hashed passcodes rather than plaintext in localStorage', async () => {
    // Account storage should contain a salt and hash, never the plain passcode.
    const user = userEvent.setup()
    renderApp('/login')

    await user.click(screen.getByRole('button', { name: /create new account/i }))
    await user.type(screen.getByLabelText(/username/i), 'rushil')
    await user.type(screen.getByLabelText(/^passcode$/i), 'secret99')
    await user.type(screen.getByLabelText(/confirm passcode/i), 'secret99')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => {
      expect(screen.getByText(/signed in as rushil/i)).toBeInTheDocument()
    })

    const rawUsers = localStorage.getItem('planetdex_users') || ''
    expect(rawUsers).not.toContain('secret99')

    const parsedUsers = JSON.parse(rawUsers) as Array<{
      username: string
      salt: string
      passcodeHash: string
    }>
    expect(parsedUsers).toHaveLength(1)
    expect(parsedUsers[0].salt).toHaveLength(32)
    expect(parsedUsers[0].passcodeHash).toHaveLength(64)
  })

  it('toggles passcode visibility when clicking Show and Hide', async () => {
    // The passcode field should switch between password and plain-text modes.
    const user = userEvent.setup()
    renderApp('/login')

    const passcodeInput = screen.getByLabelText(/^passcode$/i)
    expect(passcodeInput).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: /^show$/i }))
    expect(passcodeInput).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: /^hide$/i }))
    expect(passcodeInput).toHaveAttribute('type', 'password')
  })
})
