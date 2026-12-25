import { Navigate } from 'react-router'
import { ApiError } from '../lib/api'

// Shows a load error. A 401 means the session ended, so go back to the sign-in page.
export function LoadError({ error }) {
  if (error instanceof ApiError && error.status === 401) return <Navigate to="/admin/login" replace />
  return <p className="admin-error" role="alert">{error?.message || 'Something went wrong.'}</p>
}

export function Field({ id, label, hint, error, children }) {
  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && <p className="admin-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="admin-error" id={`${id}-error`}>{error}</p>}
    </div>
  )
}
