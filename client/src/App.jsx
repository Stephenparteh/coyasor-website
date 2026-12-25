import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/layout/Layout'
import { themes } from './data/themes'
import About from './pages/About'
import Contact from './pages/Contact'
import Donate from './pages/Donate'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import ProgramDetail from './pages/ProgramDetail'
import Programs from './pages/Programs'
import Team from './pages/Team'
import ThematicAreas from './pages/ThematicAreas'
import ThemePage from './pages/ThemePage'

// The admin area is loaded only when someone opens /admin, so public visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    <Routes>
      <Route
        path="admin/*"
        element={
          <Suspense fallback={<p role="status" style={{ padding: '3rem 1rem', textAlign: 'center' }}>Loading…</p>}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="overview" element={<Navigate to="/about" replace />} />
        <Route path="thematic-areas" element={<ThematicAreas />} />
        {themes.map((theme) => (
          <Route key={theme.slug} path={theme.path.slice(1)} element={<ThemePage theme={theme} />} />
        ))}
        <Route path="team" element={<Team />} />
        <Route path="programs" element={<Programs />} />
        <Route path="programs/:slug" element={<ProgramDetail />} />
        <Route path="payment" element={<Donate />} />
        <Route path="payement" element={<Navigate to="/payment" replace />} />
        <Route path="donate" element={<Navigate to="/payment" replace />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
