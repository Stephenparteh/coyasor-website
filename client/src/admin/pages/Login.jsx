import { useState } from 'react'
import { useNavigate } from 'react-router'
import { api, ApiError } from '../../lib/api'
import { Field } from '../ui'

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
    <main className="admin admin-login">
      <h1>COYASOR admin</h1>
      <form className="admin-card" onSubmit={submit}>
        <h2>Sign in</h2>
        <Field id="login-email" label="Email">
          <input id="login-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field id="login-password" label="Password">
          <input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button type="submit" className="admin-btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  )
}
