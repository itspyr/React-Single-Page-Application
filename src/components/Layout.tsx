import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import TravelExplore from '@mui/icons-material/TravelExplore'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import {Explore} from "@mui/icons-material";
import {CompareArrows} from '@mui/icons-material'
import { useEffect, useRef } from 'react'


function Layout() {
    const { user, isAuthenticated, logout } = useAuth()
    const navigate = useNavigate()
    const menuRef = useRef<HTMLDetailsElement>(null)
    useEffect(() => {
        // click anywhere outside the menu closes it
        function handleClickOutside(e: MouseEvent) {
            const menu = menuRef.current
            if (menu && menu.open && !menu.contains(e.target as Node)) {
                menu.open = false
            }
        }

        // Escape key closes it
        function handleEscape(e: KeyboardEvent) {
            if (e.key === 'Escape' && menuRef.current) menuRef.current.open = false
        }

        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('keydown', handleEscape)

        // remove both listeners when the nav goes away
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('keydown', handleEscape)
        }
    }, [])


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
                            <Link to="/explore" style={{ display: 'flex' }}>
                                <Explore sx={{ color: '#FCF9EC' }} />
                            </Link>
                            <Link to="/compare" style={{ display: 'flex' }}>
                                <CompareArrows sx={{ color: '#FCF9EC' }} />
                            </Link>

                            <details ref={menuRef} style={{ position: 'relative' }}>

                                <summary style={{ display: 'flex', cursor: 'pointer' }}>
                                    <AccountCircleIcon sx={{ color: '#FCF9EC' }} />
                                </summary>
                                <div
                                    onClick={(e) => e.currentTarget.closest('details')?.removeAttribute('open')}
                                    style={{
                                        position: 'absolute',
                                        right: 0,
                                        top: '130%',
                                        zIndex: 10,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '0.75rem',
                                        padding: '0.9rem',
                                        borderRadius: '6px',
                                        border: '1px solid #C9B5E0',
                                        backgroundColor: '#6061B6',
                                        whiteSpace: 'nowrap',
                                        textAlign: 'left',
                                    }}
                                >
                                    <span>Signed in as {user?.username}</span>
                                    <Link to="/profile" style={{
                                        padding: '0.4rem 0.9rem',
                                        borderRadius: '6px',
                                        border: '1px solid #C9B5E0',
                                        backgroundColor: '#00105B',
                                        color: '#FCF9EC',
                                        textDecoration: 'none',
                                        textAlign: 'center',
                                    }}>
                                        Profile
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        style={{
                                            padding: '0.4rem 0.9rem',
                                            borderRadius: '6px',
                                            border: '1px solid #C9B5E0',
                                            backgroundColor: '#00105B',
                                            color: '#FCF9EC',
                                            font: 'inherit',
                                            textAlign: 'center',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Logout
                                    </button>
                                </div>
                            </details>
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