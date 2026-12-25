import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api, ApiError } from '../../lib/api'
import useLoad from '../useLoad'
import { describedBy } from '../describedBy'
import { Field, LoadError, Loading, Notice, PageHead } from '../ui'

const slugify = (text) =>
  text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)

const blank = { title: '', slug: '', summary: '', description: '', image_path: '', image_alt: '', status: 'draft', deadline: '', form_id: '' }

function ProgramForm({ program }) {
  const navigate = useNavigate()
  const isNew = !program
  const forms = useLoad('/api/admin/forms')
  const [values, setValues] = useState(program ? { ...blank, ...Object.fromEntries(Object.entries(program).map(([k, v]) => [k, v ?? ''])) } : blank)
  const [slugEdited, setSlugEdited] = useState(!isNew)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)

  const set = (field) => (e) => {
    const value = e.target.value
    setValues((v) => ({ ...v, [field]: value, ...(field === 'title' && !slugEdited ? { slug: slugify(value) } : {}) }))
    setErrors((errs) => ({ ...errs, [field]: undefined }))
  }

  const chooseImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setErrors((errs) => ({ ...errs, image_path: undefined }))
    try {
      const { path } = await api.upload('/api/admin/uploads', file)
      setValues((v) => ({ ...v, image_path: path }))
    } catch (err) {
      setErrors((errs) => ({ ...errs, image_path: err.message }))
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    setMessage('')
    const found = {}
    if (values.image_path && !values.image_alt.trim()) found.image_alt = 'Write a short description of the photo (alt text).'
    if (Object.keys(found).length) {
      setErrors(found)
      document.getElementById('program-image_alt')?.focus()
      return
    }
    setBusy(true)
    const body = { ...values, deadline: values.deadline || null, image_path: values.image_path || null, image_alt: values.image_path ? values.image_alt : null }
    delete body.id; delete body.created_at; delete body.updated_at; delete body.closed; delete body.acceptingApplications
    try {
      if (isNew) {
        const { program: created } = await api.post('/api/admin/programs', body)
        navigate(`/admin/programs/${created.id}`, { replace: true })
      } else {
        await api.patch(`/api/admin/programs/${program.id}`, body)
        setMessage('Saved.')
      }
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields)
        document.getElementById(`program-${Object.keys(err.fields)[0]}`)?.focus()
      } else setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  const field = (id, label, control, hint) => (
    <Field id={`program-${id}`} label={label} hint={hint} error={errors[id]}>{control}</Field>
  )
  const props = (id, hint) => ({
    id: `program-${id}`,
    value: values[id],
    onChange: set(id),
    'aria-invalid': Boolean(errors[id]),
    'aria-describedby': describedBy(`program-${id}`, hint, errors[id]),
  })

  return (
    <>
      <Link className="adm-back" to="/admin/programs">← All programs</Link>
      <PageHead title={isNew ? 'New program' : 'Edit program'} />
      <form className="adm-panel adm-form" onSubmit={submit} noValidate>
        {field('title', 'Title', <input type="text" maxLength={150} required {...props('title')} />)}
        {field('slug', 'Slug', (
          <input type="text" maxLength={80} required {...props('slug', 'The page address: /programs/…')}
            onChange={(e) => { setSlugEdited(true); set('slug')(e) }} />
        ), 'The page address: /programs/…')}
        {field('summary', 'Summary', <input type="text" maxLength={300} required {...props('summary')} />)}
        {field('description', 'Description', <textarea rows={8} maxLength={10000} required {...props('description', 'Separate paragraphs with a blank line.')} />, 'Separate paragraphs with a blank line.')}

        <fieldset className="adm-fieldset">
          <legend className="adm-legend">Photo</legend>
          {values.image_path && <img className="adm-photo-preview adm-photo-preview--wide" src={values.image_path} alt={values.image_alt || 'Preview of the uploaded photo'} />}
          <Field id="program-image_file" label={values.image_path ? 'Replace photo' : 'Upload photo'} hint="JPEG, PNG or WebP, up to 10 MB. It is resized and stripped of location data automatically." error={errors.image_path}>
            <input id="program-image_file" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseImage} disabled={uploading} aria-describedby="program-image_file-hint" />
          </Field>
          {uploading && <p role="status" className="adm-hint">Uploading…</p>}
          {values.image_path && (
            <>
              {field('image_alt', 'Alt text (required)', <input type="text" maxLength={200} {...props('image_alt', 'Describe what the photo shows, for people who cannot see it.')} />, 'Describe what the photo shows, for people who cannot see it.')}
              <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" onClick={() => setValues((v) => ({ ...v, image_path: '', image_alt: '' }))}>Remove photo</button>
            </>
          )}
        </fieldset>

        <div className="adm-two">
          {field('status', 'Status', (
            <select {...props('status', 'Draft programs are not shown on the website.')}>
              <option value="draft">Draft (hidden)</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          ), 'Draft programs are not shown on the website.')}
          {field('form_id', 'Application form', (
            <select {...props('form_id', 'Applicants answer the questions of this form. Create forms under Forms.')}>
              <option value="">No form (applications not open yet)</option>
              {(forms.data?.forms ?? []).map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          ), 'Applicants answer the questions of this form. Create forms under Forms.')}
          {field('deadline', 'Deadline (optional)', <input type="date" {...props('deadline', 'Open until the end of this day, Liberia time.')} />, 'Open until the end of this day, Liberia time.')}
        </div>

        <Notice kind={message === 'Saved.' || message.startsWith('Your password') ? 'success' : 'error'}>{message}</Notice>
        <div className="adm-form-actions">
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy || uploading}>{busy ? 'Saving…' : 'Save program'}</button>
          {!isNew && values.status !== 'draft' && <Link to={`/programs/${values.slug}`} target="_blank" rel="noreferrer">View on site<span className="sr-only"> (opens in a new tab)</span></Link>}
        </div>
      </form>
    </>
  )
}

function EditExisting({ id }) {
  const { data, error, loading } = useLoad(`/api/admin/programs/${id}`)
  if (error) return <LoadError error={error} />
  if (loading || !data) return <Loading />
  // Keyed by id so the form starts fresh for each program.
  return <ProgramForm key={data.program.id} program={data.program} />
}

export default function ProgramEdit() {
  const { id } = useParams()
  useEffect(() => { window.scrollTo(0, 0) }, [id])
  return id ? <EditExisting id={id} /> : <ProgramForm />
}
