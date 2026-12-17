import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Search from './pages/Search'
import Login from './pages/Login'
import ProfilePage from "./pages/Profile";
import Compare from './pages/Compare'
import Explore from './pages/Explore'
// planet results + detail pages
import Results from './pages/Results'
import PlanetDetail from './pages/PlanetDetail'

/* routing pages setup */
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
            <Route path="profile" element={<ProfilePage />} />
            <Route path="/" element={<Search />} />
            <Route path="/search" element={<Search />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/results" element={<Results />} />
            <Route path="/planets/:name" element={<PlanetDetail />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App