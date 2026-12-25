import { useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router'
import { ApiError } from '../lib/api'

// Shows a load error. A 401 means the session ended, so go back to the sign-in page.
export function LoadError({ error }) {
  if (error instanceof ApiError && error.status === 401) return <Navigate to="/admin/login" replace />
  return <p className="adm-notice adm-notice--error" role="alert">{error?.message || 'Something went wrong.'}</p>
}

export function Loading() {
  return <p role="status" className="adm-hint">Loading…</p>
}

// Page title with the one primary action on the right.
export function PageHead({ title, children }) {
  return (
    <div className="adm-page-head">
      <h1>{title}</h1>
      {children && <div className="adm-actions">{children}</div>}
    </div>
  )
}

// A message that screen readers announce: errors interrupt (alert), everything else is polite (status).
export function Notice({ kind = 'info', children }) {
  if (!children) return null
  return (
    <p className={`adm-notice adm-notice--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}

export function Field({ id, label, hint, error, children }) {
  return (
    <div className="adm-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && <p className="adm-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="adm-error-text" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

// Small coloured label. The text always says the state, so colour is never the only signal.
export function Label({ tone = 'muted', children }) {
  return <span className={`adm-label adm-label--${tone}`}>{children}</span>
}

export function Empty({ children }) {
  return <p className="adm-empty">{children}</p>
}

// Delete with a plain inline confirm step: first click asks, second click deletes. Escape or Cancel backs out.
export function ConfirmDelete({ what, onConfirm, label = 'Delete', size = 'sm' }) {
  const [asking, setAsking] = useState(false)
  const yes = useRef(null)
  const trigger = useRef(null)
  useEffect(() => {
    if (asking) yes.current?.focus()
  }, [asking])
  const cancel = () => {
    setAsking(false)
    requestAnimationFrame(() => trigger.current?.focus())
  }
  if (!asking) {
    return (
      <button ref={trigger} type="button" className={`adm-btn adm-btn--danger adm-btn--${size}`} onClick={() => setAsking(true)} aria-label={`${label} ${what}`}>
        {label}
      </button>
    )
  }
  return (
    <span className="adm-confirm" role="group" aria-label={`Confirm: ${label} ${what}`} onKeyDown={(e) => e.key === 'Escape' && cancel()}>
      <span className="adm-confirm-text">{label} {what}? This cannot be undone.</span>
      <button ref={yes} type="button" className="adm-btn adm-btn--danger-solid adm-btn--sm" onClick={() => { setAsking(false); onConfirm() }}>
        Yes, {label.toLowerCase()}
      </button>
      <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" onClick={cancel}>Cancel</button>
    </span>
  )
}
