import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../../lib/api'
import useLoad from '../useLoad'
import { ConfirmDelete, Field, Label, LoadError, Loading, Notice, PageHead } from '../ui'
import { STATUSES, statusLabel, statusTone } from '../statuses'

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
    try {
      await api.delete(`/api/admin/applications/${application.id}`)
      navigate('/admin/applications', { replace: true })
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <>
      <Link className="adm-back" to="/admin/applications">← All applications</Link>
      <PageHead title={application.applicant} />
      <p className="adm-hint" style={{ marginTop: '-1rem', marginBottom: '1.25rem' }}>
        Applied to <strong>{application.program_title}</strong> on {when(application.created_at)} · <Label tone={statusTone[application.status]}>{statusLabel(application.status)}</Label>
      </p>

      <section className="adm-panel adm-form--wide" aria-labelledby="answers-heading">
        <h2 id="answers-heading">Answers</h2>
        <dl className="adm-answers">
          {application.answers.map((a) => (
            <div key={a.id}>
              <dt>{a.label}</dt>
              <dd>{show(a.value) || <span className="adm-hint">No answer</span>}</dd>
            </div>
          ))}
        </dl>
        <p className="adm-hint" style={{ marginTop: '1rem' }}>Questions are shown as the applicant saw them, even if the form has changed since.</p>
      </section>

      <form className="adm-panel adm-form" onSubmit={save}>
        <h2>Review</h2>
        <Field id="app-status" label="Status">
          <select id="app-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </Field>
        <Field id="app-note" label="Note" hint="Only you can see this.">
          <textarea id="app-note" rows={4} maxLength={5000} value={note} onChange={(e) => setNote(e.target.value)} aria-describedby="app-note-hint" />
        </Field>
        <Notice kind={message === 'Saved.' ? 'success' : 'error'}>{message}</Notice>
        <div className="adm-form-actions">
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
          <ConfirmDelete what="this application" label="Delete" onConfirm={remove} size="md" />
        </div>
      </form>
    </>
  )
}

export default function ApplicationDetail() {
  const { id } = useParams()
  const { data, error, loading } = useLoad(`/api/admin/applications/${id}`)
  if (error) return <LoadError error={error} />
  if (loading || !data) return <Loading />
  return <Detail key={data.application.id} application={data.application} />
}
