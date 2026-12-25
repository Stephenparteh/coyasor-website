import { useState } from 'react'
import { useNavigate } from 'react-router'
import { api, ApiError } from '../../lib/api'
import { Field } from '../ui'
import '../styles/base.css'
import '../styles/components.css'
import '../styles/pages.css'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await api.post('/api/auth/login', { email, password })
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'The server cannot be reached right now.')
      setBusy(false)
    }
  }

  return (
    <div className="adm adm-login">
      <div className="adm-login-brand">
        <span className="adm-logo"><img src="/images/logo.png" alt="COYASOR" width="141" height="100" /></span>
        <p className="adm-brand-name" style={{ margin: 0 }}>COYASOR admin</p>
        <h1>Manage the website</h1>
        <p>Programs, applications, messages, team and photos, all in one place.</p>
      </div>
      <main className="adm-login-form-side">
        <form className="adm-login-form" onSubmit={submit}>
          <h2>Sign in</h2>
          <span className="adm-underline" aria-hidden="true" />
          <Field id="login-email" label="Email">
            <input id="login-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field id="login-password" label="Password">
            <input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          {error && <p className="adm-notice adm-notice--error" role="alert">{error}</p>}
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </main>
    </div>
  )
}
