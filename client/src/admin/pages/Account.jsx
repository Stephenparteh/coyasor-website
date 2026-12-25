import { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { describedBy } from '../describedBy'
import { Field } from '../ui'

const empty = { currentPassword: '', newPassword: '', confirm: '' }

export default function Account() {
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    setErrors((errs) => ({ ...errs, [field]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setMessage('')
    if (values.newPassword.length < 12) return setErrors({ newPassword: 'The new password must be at least 12 characters.' })
    if (values.newPassword !== values.confirm) return setErrors({ confirm: 'The two passwords do not match.' })
    setBusy(true)
    try {
      await api.post('/api/auth/password', { currentPassword: values.currentPassword, newPassword: values.newPassword })
      setValues(empty)
      setErrors({})
      setMessage('Your password has been changed.')
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrors(err.fields)
      else setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  const input = (id, label, hint) => (
    <Field id={`acct-${id}`} label={label} hint={hint} error={errors[id]}>
      <input
        id={`acct-${id}`}
        type="password"
        autoComplete={id === 'currentPassword' ? 'current-password' : 'new-password'}
        required
        value={values[id]}
        onChange={set(id)}
        aria-invalid={Boolean(errors[id])}
        aria-describedby={describedBy(`acct-${id}`, hint, errors[id])}
      />
    </Field>
  )

  return (
    <>
      <h1>Account</h1>
      <form className="admin-card admin-form" onSubmit={submit} noValidate>
        <h2>Change password</h2>
        {input('currentPassword', 'Current password')}
        {input('newPassword', 'New password', 'At least 12 characters.')}
        {input('confirm', 'Repeat the new password')}
        {message && <p role="status" className="admin-note">{message}</p>}
        <button type="submit" className="admin-btn" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
      </form>
    </>
  )
}
