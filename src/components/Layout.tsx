import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function Layout() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <>
      <nav
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.85rem 1.5rem',
          backgroundColor: '#00105B',
          color: '#FCF9EC',
        }}
      >
        <Link to="/" style={{ color: '#FCF9EC', textDecoration: 'none', fontWeight: 700 }}>
          PlanetDex
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {isAuthenticated ? (
            <>
              <span style={{ color: '#C9B5E0' }}>Signed in as {user?.username}</span>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  padding: '0.4rem 0.9rem',
                  borderRadius: '6px',
                  border: '1px solid #C9B5E0',
                  backgroundColor: '#6061B6',
                  color: '#FCF9EC',
                  cursor: 'pointer',
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" style={{ color: '#C9B5E0', textDecoration: 'none' }}>
              Login
            </Link>
          )}
        </div>
      </nav>
      <Outlet />
    </>
  )
}

export default Layout