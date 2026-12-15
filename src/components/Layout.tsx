import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import TravelExplore from '@mui/icons-material/TravelExplore'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import {Explore} from "@mui/icons-material";
import {CompareArrows} from '@mui/icons-material'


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
          PLANETDEX
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {isAuthenticated ? (
            <>
                <Link to="/search" style={{ display: 'flex' }}>
                    <TravelExplore sx={{ color: '#FCF9EC' }} />
                </Link>
                <Link to="/profile" style={{ display: 'flex' }}>
                    <AccountCircleIcon sx={{ color: '#FCF9EC' }} />
                </Link>
                <Link to="/explore" style={{ display: 'flex' }}>
                    <Explore sx={{ color: '#FCF9EC' }} />
                </Link>
                <Link to="/compare" style={{ display: 'flex' }}>
                    <CompareArrows sx={{ color: '#FCF9EC' }} />
                </Link>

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
                <span style={{ color: '#C9B5E0' }}>Signed in as {user?.username}</span>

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