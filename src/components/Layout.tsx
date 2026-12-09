import { Outlet} from 'react-router-dom'

function Layout() {
    return (
        <>
            <nav>NavBar goes here</nav>
        <Outlet />
        </>
    )
}
export default Layout