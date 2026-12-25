import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router'
import { api, ApiError } from '../lib/api'
import Account from './pages/Account'
import ApplicationDetail from './pages/ApplicationDetail'
import ApplicationsList from './pages/ApplicationsList'
import FormEdit from './pages/FormEdit'
import FormsList from './pages/FormsList'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Messages from './pages/Messages'
import ProgramEdit from './pages/ProgramEdit'
import ProgramsList from './pages/ProgramsList'
import './admin.css'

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

function AdminLayout() {
  const navigate = useNavigate()
  const [state, setState] = useState({ status: 'loading', user: null })

  useEffect(() => {
    let live = true
    api
      .get('/api/auth/me')
      .then((data) => live && setState({ status: 'in', user: data.user }))
      .catch((err) => live && setState({ status: err instanceof ApiError && err.status === 401 ? 'out' : 'error', user: null }))
    return () => { live = false }
  }, [])

  if (state.status === 'loading') return <p className="admin-center" role="status">Loading…</p>
  if (state.status === 'out') return <Navigate to="/admin/login" replace />
  if (state.status === 'error') {
    return <p className="admin-center" role="alert">The server cannot be reached right now. Please try again in a moment.</p>
  }

  const signOut = async () => {
    await api.post('/api/auth/logout').catch(() => {})
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin">
      <a className="skip-link" href="#admin-main">Skip to content</a>
      <header className="admin-header">
        <strong className="admin-brand">COYASOR admin</strong>
        <nav aria-label="Admin">
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/programs">Programs</NavLink>
          <NavLink to="/admin/forms">Forms</NavLink>
          <NavLink to="/admin/applications">Applications</NavLink>
          <NavLink to="/admin/messages">Messages</NavLink>
          <NavLink to="/admin/account">Account</NavLink>
        </nav>
        <div className="admin-header-end">
          <Link to="/" target="_blank" rel="noreferrer">View site</Link>
          <button type="button" className="admin-btn admin-btn-ghost" onClick={signOut}>Sign out</button>
        </div>
      </header>
      <main id="admin-main" className="admin-main">
        <Outlet />
      </main>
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
        <Route path="account" element={<Account />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  )
}
