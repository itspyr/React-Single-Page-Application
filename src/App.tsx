import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Search from './pages/Search'
import Login from './pages/Login'
import ProfilePage from "./pages/Profile";
{/*Added for planet results*/}
import Results from './pages/Results'
import PlanetDetail from './pages/PlanetDetail'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
            <Route path="profile" element={<ProfilePage />} />
            <Route path="/" element={<Search />} />
            <Route path="/search" element={<Search />} />
            {/*Added for planet results*/}
            <Route path="/results" element={<Results />} />
            <Route path="/planets/:name" element={<PlanetDetail />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App