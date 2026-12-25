import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router'
import { api, ApiError } from '../lib/api'
import Account from './pages/Account'
import ApplicationDetail from './pages/ApplicationDetail'
import ApplicationsList from './pages/ApplicationsList'
import FormEdit from './pages/FormEdit'
import FormsList from './pages/FormsList'
import Dashboard from './pages/Dashboard'
import GalleryAdmin from './pages/GalleryAdmin'
import SiteDetails from './pages/SiteDetails'
import TeamEdit from './pages/TeamEdit'
import TeamList from './pages/TeamList'
import Login from './pages/Login'
import Messages from './pages/Messages'
import ProgramEdit from './pages/ProgramEdit'
import ProgramsList from './pages/ProgramsList'
import './styles/base.css'
import './styles/layout.css'
import './styles/components.css'
import './styles/pages.css'

// Everything under /admin. Loaded on demand, has its own layout, and is not linked from the public site.
function useNoIndex() {
  useEffect(() => {
    let tag = document.querySelector('meta[name="robots"]')
    if (!tag) {
      tag = document.createElement('meta')
      tag.name = 'robots'
      document.head.appendChild(tag)
    }
    tag.content = 'noindex, nofollow'
    document.title = 'Admin | COYASOR'
  }, [])
}

const NAV = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/programs', label: 'Programs' },
  { to: '/admin/forms', label: 'Forms' },
  { to: '/admin/applications', label: 'Applications' },
  { to: '/admin/messages', label: 'Messages' },
  { to: '/admin/team', label: 'Team' },
  { to: '/admin/gallery', label: 'Gallery' },
  { to: '/admin/site-details', label: 'Site details' },
  { to: '/admin/account', label: 'Account' },
]

const NARROW = '(max-width: 899.98px)'

function AdminLayout() {
  const navigate = useNavigate()
  const [state, setState] = useState({ status: 'loading', user: null })
  const [open, setOpen] = useState(false)
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches)
  const sidebar = useRef(null)
  const menuButton = useRef(null)

  useEffect(() => {
    let live = true
    api
      .get('/api/auth/me')
      .then((data) => live && setState({ status: 'in', user: data.user }))
      .catch((err) => live && setState({ status: err instanceof ApiError && err.status === 401 ? 'out' : 'error', user: null }))
    return () => { live = false }
  }, [])

  useEffect(() => {
    const query = window.matchMedia(NARROW)
    const onChange = () => setNarrow(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const menuOpen = narrow && open

  // While the menu is open on a narrow screen: focus moves in, Tab stays inside, Escape closes and focus returns.
  useEffect(() => {
    if (!menuOpen) return undefined
    const links = () => [...sidebar.current.querySelectorAll('a, button')]
    links()[0]?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      } else if (e.key === 'Tab') {
        const items = links()
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  if (state.status === 'loading') return <p className="adm adm-center" role="status">Loading…</p>
  if (state.status === 'out') return <Navigate to="/admin/login" replace />
  if (state.status === 'error') {
    return <p className="adm adm-center" role="alert">The server cannot be reached right now. Please try again in a moment.</p>
  }

  const signOut = async () => {
    await api.post('/api/auth/logout').catch(() => {})
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="adm adm-shell">
      <a className="adm-skip" href="#admin-main">Skip to content</a>
      <div className="adm-topbar">
        <button
          ref={menuButton}
          type="button"
          className="adm-menu-btn"
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
          onClick={() => setOpen((o) => !o)}
        >
          Menu
        </button>
        <strong>COYASOR admin</strong>
      </div>
      <div className={`adm-scrim${menuOpen ? ' is-open' : ''}`} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside
        id="admin-sidebar"
        ref={sidebar}
        className={`adm-sidebar${menuOpen ? ' is-open' : ''}`}
        aria-label="Admin"
        inert={narrow && !menuOpen ? true : undefined}
      >
        <div className="adm-brand">
          <span className="adm-logo"><img src="/images/logo.png" alt="COYASOR" width="141" height="100" /></span>
          <span className="adm-brand-name">COYASOR admin</span>
        </div>
        <nav className="adm-nav" aria-label="Admin sections">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setOpen(false)}>{item.label}</NavLink>
          ))}
        </nav>
        <div className="adm-sidebar-end">
          <Link to="/" target="_blank" rel="noreferrer" className="adm-nav-link">View site<span className="sr-only"> (opens in a new tab)</span></Link>
          <button type="button" className="adm-signout" onClick={signOut}>Sign out</button>
        </div>
      </aside>
      <div className="adm-body">
        <main id="admin-main" className="adm-main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default function AdminApp() {
  useNoIndex()
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="programs" element={<ProgramsList />} />
        <Route path="programs/new" element={<ProgramEdit />} />
        <Route path="programs/:id" element={<ProgramEdit />} />
        <Route path="forms" element={<FormsList />} />
        <Route path="forms/new" element={<FormEdit />} />
        <Route path="forms/:id" element={<FormEdit />} />
        <Route path="applications" element={<ApplicationsList />} />
        <Route path="applications/:id" element={<ApplicationDetail />} />
        <Route path="messages" element={<Messages />} />
        <Route path="team" element={<TeamList />} />
        <Route path="team/new" element={<TeamEdit />} />
        <Route path="team/:id" element={<TeamEdit />} />
        <Route path="gallery" element={<GalleryAdmin />} />
        <Route path="site-details" element={<SiteDetails />} />
        <Route path="account" element={<Account />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  )
}
