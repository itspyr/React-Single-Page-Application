import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import './Login.css'

type AuthMode = 'login' | 'register' | 'reset'

function Login() {
  const { isAuthenticated, login, register, resetPasscode } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [mode, setMode] = useState<AuthMode>('login')
  const [username, setUsername] = useState('')
  const [passcode, setPasscode] = useState('')
  const [confirmPasscode, setConfirmPasscode] = useState('')
  const [showPasscode, setShowPasscode] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const redirectTo =                                            //send back to the page user was trying to access before login
    (location.state as { from?: { pathname: string } } | null)?.from?.pathname || '/'

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace /> //Skip login if user is already authenticated
  }
// reset the form state when switching between login, register, and reset modes
  function switchMode(nextMode: AuthMode) {
    setMode(nextMode)
    setError('')
    setSuccessMessage('')
    setPasscode('')
    setConfirmPasscode('')
  }

  /*  validation of user input for login form */
  function validateForm(): string | null {
    const trimmedUser = username.trim()
    if (!trimmedUser) {
      return 'Username is required.'
    }
    if (trimmedUser.length < 3) {
      return 'Username must be at least 3 characters.'
    }
    if (!passcode) {
      return 'Passcode is required.'
    }
    if (passcode.length < 6) {
      return 'Passcode must be at least 6 characters.'
    }
    if ((mode === 'register' || mode === 'reset') && passcode !== confirmPasscode) {
      return 'Passcodes do not match.'
    }
    return null
  }
// handle login, account creation, and passcode reset form submission
  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSuccessMessage('')

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setIsSubmitting(true)
    try {
      if (mode === 'login') {
        await login(username, passcode)
        navigate(redirectTo, { replace: true })
      } else if (mode === 'register') {
        await register(username, passcode)
        navigate(redirectTo, { replace: true })
      } else {
        await resetPasscode(username, passcode)
        setSuccessMessage('Passcode updated. You can now log in.')
        setMode('login')
        setPasscode('')
        setConfirmPasscode('')
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }
// determine the heading, tagline, and button label based on the current mode (login, register, reset)
  const headingText =
    mode === 'login'
      ? 'PlanetDex Login'
      : mode === 'register'
        ? 'Create PlanetDex Account'
        : 'Reset Passcode'

  const taglineText =
    mode === 'login'
      ? 'Chart worlds beyond our solar system'
      : mode === 'register'
        ? 'Create an account to start exploring'
        : 'Enter your username and choose a new passcode'

  const buttonLabel =
    mode === 'login'
      ? 'Login'
      : mode === 'register'
        ? 'Create Account'
        : 'Update Passcode'
// login form layout left and right
  return (
    <section className="login-page">
      <div className="login-visual-panel">
        <div className="login-planet-orbit" aria-hidden="true">
          <div className="login-planet-sphere" />
          <div className="login-planet-ring" />
        </div>
        <div className="login-visual-copy">
          <span className="login-badge">Deep Space Telemetry</span>
          <h2>Explore Worlds Across the Galaxy</h2>
          <p>
            Browse planets and exoplanets by temperature, mass, orbital period,
            and distance in light years.
          </p>
        </div>
      </div>

      <div className="login-form-panel">
        <div className="login-card">
          <h1>{headingText}</h1>
          <p className="login-tagline">{taglineText}</p>

          {error && (
            <div className="login-alert login-alert-error" role="alert">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="login-alert login-alert-success" role="status">
              {successMessage}
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="login-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>

            <div className="login-field">
              <label htmlFor="passcode">
                {mode === 'reset' ? 'New Passcode' : 'Passcode'}
              </label>
              <div className="login-passcode-wrapper">
                <input
                  id="passcode"
                  type={showPasscode ? 'text' : 'password'}
                  placeholder="Minimum 6 characters"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                />
                <button
                  type="button"
                  className="login-toggle-btn"
                  onClick={() => setShowPasscode((prev) => !prev)}
                >
                  {showPasscode ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {(mode === 'register' || mode === 'reset') && (
              <div className="login-field">
                <label htmlFor="confirmPasscode">Confirm Passcode</label>
                <input
                  id="confirmPasscode"
                  type={showPasscode ? 'text' : 'password'}
                  placeholder="Re-enter passcode"
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
            )}

            <button
              type="submit"
              className="login-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Please wait...' : buttonLabel}
            </button>
          </form>

          <div className="login-links">
            {mode !== 'reset' && (
              <button
                type="button"
                className="login-link-btn"
                onClick={() => switchMode('reset')}
              >
                Forgot passcode?
              </button>
            )}

            {mode === 'login' ? (
              <button
                type="button"
                className="login-link-btn"
                onClick={() => switchMode('register')}
              >
                Create new account
              </button>
            ) : (
              <button
                type="button"
                className="login-link-btn"
                onClick={() => switchMode('login')}
              >
                Back to Login
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Login
