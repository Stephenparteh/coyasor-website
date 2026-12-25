import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../../lib/api'
import useLoad from '../useLoad'
import { Field, LoadError } from '../ui'
import { STATUSES } from '../statuses'

const when = (iso) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' })
const show = (value) => (Array.isArray(value) ? value.join(', ') : value === 'yes' ? 'Yes' : value === 'no' ? 'No' : value)

function Detail({ application }) {
  const navigate = useNavigate()
  const [status, setStatus] = useState(application.status)
  const [note, setNote] = useState(application.admin_note)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      await api.patch(`/api/admin/applications/${application.id}`, { status, admin_note: note })
      setMessage('Saved.')
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!window.confirm(`Delete the application from ${application.applicant}? This cannot be undone.`)) return
    try {
      await api.delete(`/api/admin/applications/${application.id}`)
      navigate('/admin/applications', { replace: true })
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <>
      <p><Link to="/admin/applications">← All applications</Link></p>
      <h1>{application.applicant}</h1>
      <p className="admin-hint">
        Applied to <strong>{application.program_title}</strong> on {when(application.created_at)}
      </p>

      <section className="admin-card" aria-labelledby="answers-heading">
        <h2 id="answers-heading">Answers</h2>
        <dl className="admin-answers">
          {application.answers.map((a) => (
            <div key={a.id}>
              <dt>{a.label}</dt>
              <dd className="admin-pre">{show(a.value) || <span className="admin-hint">No answer</span>}</dd>
            </div>
          ))}
        </dl>
        <p className="admin-hint">Questions and labels are shown as the applicant saw them, even if the form has changed since.</p>
      </section>

      <form className="admin-card admin-form" onSubmit={save}>
        <h2>Review</h2>
        <Field id="app-status" label="Status">
          <select id="app-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </Field>
        <Field id="app-note" label="Note (only you can see this)">
          <textarea id="app-note" rows={4} maxLength={5000} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        {message && <p role="status" className="admin-note">{message}</p>}
        <div className="admin-row">
          <button type="submit" className="admin-btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
          <button type="button" className="admin-btn admin-btn-danger" onClick={remove}>Delete application</button>
        </div>
      </form>
    </>
  )
}

export default function ApplicationDetail() {
  const { id } = useParams()
  const { data, error, loading } = useLoad(`/api/admin/applications/${id}`)
  if (error) return <LoadError error={error} />
  if (loading || !data) return <p role="status">Loading…</p>
  return <Detail key={data.application.id} application={data.application} />
}
