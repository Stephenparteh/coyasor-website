import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api, ApiError } from '../../lib/api'
import useLoad from '../useLoad'
import { describedBy } from '../describedBy'
import { Field, LoadError, Loading, Notice, PageHead } from '../ui'

const blank = { name: '', role: '', photo: '', photo_focus: 'top', visible: true, facebook_url: '', x_url: '', linkedin_url: '' }
const MAX_BYTES = 10 * 1024 * 1024

function TeamForm({ member }) {
  const navigate = useNavigate()
  const isNew = !member
  const [values, setValues] = useState(member ? Object.fromEntries(Object.keys(blank).map((k) => [k, member[k] ?? ''])) : blank)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState({ kind: 'success', text: '' })
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)

  const set = (id) => (e) => {
    setValues((v) => ({ ...v, [id]: e.target.value }))
    setErrors((errs) => ({ ...errs, [id]: undefined }))
  }
  const props = (id, hint) => ({
    id: `team-${id}`,
    value: values[id],
    onChange: set(id),
    'aria-invalid': Boolean(errors[id]),
    'aria-describedby': describedBy(`team-${id}`, hint, errors[id]),
  })
  const field = (id, label, control, hint) => (
    <Field id={`team-${id}`} label={label} hint={hint} error={errors[id]}>{control}</Field>
  )

  const choosePhoto = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_BYTES) {
      setErrors((errs) => ({ ...errs, photo: 'That photo is larger than 10 MB.' }))
      e.target.value = ''
      return
    }
    setUploading(true)
    setErrors((errs) => ({ ...errs, photo: undefined }))
    try {
      const { path } = await api.upload('/api/admin/uploads', file)
      setValues((v) => ({ ...v, photo: path }))
    } catch (err) {
      setErrors((errs) => ({ ...errs, photo: err.message }))
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    setMessage({ kind: 'success', text: '' })
    setBusy(true)
    const body = { ...values, photo: values.photo || null }
    try {
      if (isNew) {
        await api.post('/api/admin/team', body)
        navigate('/admin/team', { replace: true })
      } else {
        await api.patch(`/api/admin/team/${member.id}`, body)
        setErrors({})
        setMessage({ kind: 'success', text: 'Saved.' })
      }
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields)
        document.getElementById(`team-${Object.keys(err.fields)[0]}`)?.focus()
      }
      setMessage({ kind: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Link className="adm-back" to="/admin/team">← All team members</Link>
      <PageHead title={isNew ? 'Add team member' : 'Edit team member'} />
      <form className="adm-panel adm-form" onSubmit={submit} noValidate>
        <div className="adm-two">
          {field('name', 'Name', <input type="text" maxLength={120} required {...props('name')} />)}
          {field('role', 'Role', <input type="text" maxLength={200} required {...props('role')} />)}
        </div>

        <fieldset className="adm-fieldset">
          <legend className="adm-legend">Photo (optional)</legend>
          {values.photo
            ? <img className="adm-photo-preview" src={values.photo} alt={`Preview of ${values.name || 'the team member'}`} style={{ objectPosition: values.photo_focus === 'center' ? '50% 50%' : '50% 20%' }} />
            : <p className="adm-hint">Without a photo, the person's initials are shown.</p>}
          <Field id="team-photo_file" label={values.photo ? 'Replace photo' : 'Upload photo'} hint="JPEG, PNG or WebP, up to 10 MB. It is resized and cleaned automatically. The website describes it as “Portrait of” the person's name." error={errors.photo}>
            <input id="team-photo_file" type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} disabled={uploading} aria-describedby="team-photo_file-hint" />
          </Field>
          {uploading && <p role="status" className="adm-hint">Uploading…</p>}
          {values.photo && (
            <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" onClick={() => setValues((v) => ({ ...v, photo: '' }))}>Remove photo</button>
          )}
        </fieldset>

        {field('photo_focus', 'Crop focus', (
          <select {...props('photo_focus', 'Where the photo is cropped. Top keeps faces in frame for most portraits.')}>
            <option value="top">Top (keeps faces in view)</option>
            <option value="center">Center</option>
          </select>
        ), 'Where the photo is cropped. Top keeps faces in frame for most portraits.')}

        <fieldset className="adm-fieldset">
          <legend className="adm-legend">Social links (optional)</legend>
          {field('facebook_url', 'Facebook', <input type="url" maxLength={300} {...props('facebook_url', 'A full address, for example https://facebook.com/…')} />, 'A full address, for example https://facebook.com/…')}
          {field('x_url', 'X', <input type="url" maxLength={300} {...props('x_url')} />)}
          {field('linkedin_url', 'LinkedIn', <input type="url" maxLength={300} {...props('linkedin_url')} />)}
          <p className="adm-hint">An icon is shown on the website only for the links you fill in.</p>
        </fieldset>

        <label className="adm-check">
          <input type="checkbox" checked={values.visible} onChange={(e) => setValues((v) => ({ ...v, visible: e.target.checked }))} /> Show on the website
        </label>

        <Notice kind={message.kind}>{message.text}</Notice>
        <div className="adm-form-actions">
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy || uploading}>{busy ? 'Saving…' : isNew ? 'Add member' : 'Save'}</button>
          <Link className="adm-btn adm-btn--secondary" to="/admin/team">Cancel</Link>
        </div>
      </form>
    </>
  )
}

function EditExisting({ id }) {
  const { data, error, loading } = useLoad(`/api/admin/team/${id}`)
  if (error) return <LoadError error={error} />
  if (loading || !data) return <Loading />
  return <TeamForm key={data.member.id} member={data.member} />
}

export default function TeamEdit() {
  const { id } = useParams()
  return id ? <EditExisting id={id} /> : <TeamForm />
}
