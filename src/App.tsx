import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Search from './pages/Search'
import Login from './pages/Login'
import ProfilePage from "./pages/Profile";
import Compare from './pages/Compare'
import ProfilePage from "./pages/Profile"
import Explore from './pages/Explore'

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
        </Route>
      </Route>
    </Routes>
  )
}

export default App