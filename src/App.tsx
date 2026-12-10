import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Search from './pages/Search.tsx'

function App() {
  return (
      <Routes>
        <Route element={<Layout />}>
          <Route path="/search" element={<Search />} />

          {/* add your page here!!: <Route path="/your-path" element={<YourPage />} /> */}
        </Route>
      </Routes>
  )
}

export default App