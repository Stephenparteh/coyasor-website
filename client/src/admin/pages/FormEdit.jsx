import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api, ApiError } from '../../lib/api'
import ApplicationForm from '../../components/ui/ApplicationForm'
import useLoad from '../useLoad'
import { Field, LoadError } from '../ui'

// Same list as the server. `choice` types need options.
const TYPES = [
  { value: 'text', label: 'Short text' },
  { value: 'textarea', label: 'Long text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'dropdown', label: 'Dropdown', choice: true },
  { value: 'radio', label: 'Radio buttons (pick one)', choice: true },
  { value: 'checkboxes', label: 'Checkboxes (pick several)', choice: true },
  { value: 'yesno', label: 'Yes / No' },
]
const isChoice = (type) => TYPES.find((t) => t.value === type)?.choice

let counter = 0
const newKey = () => `new-${(counter += 1)}`

const toEditor = (field) => ({
  key: field.id ? `id-${field.id}` : newKey(),
  id: field.id,
  type: field.type,
  label: field.label,
  help_text: field.help_text ?? '',
  placeholder: field.placeholder ?? '',
  required: field.required,
  optionsText: (field.options ?? []).join('\n'),
})

const optionsOf = (field) => (isChoice(field.type) ? field.optionsText.split('\n').map((o) => o.trim()).filter(Boolean) : [])

function FormBuilder({ form }) {
  const navigate = useNavigate()
  const isNew = !form
  const [name, setName] = useState(form?.name ?? '')
  const [fields, setFields] = useState(form ? form.fields.map(toEditor) : [])
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const change = (index, patch) => setFields((list) => list.map((f, i) => (i === index ? { ...f, ...patch } : f)))
  const move = (index, step) =>
    setFields((list) => {
      const next = [...list]
      const target = index + step
      if (target < 0 || target >= next.length) return list
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  const remove = (index) => setFields((list) => list.filter((_, i) => i !== index))
  const add = () => setFields((list) => [...list, toEditor({ type: 'text', label: '', required: false })])

  const save = async (e) => {
    e.preventDefault()
    setMessage('')
    setErrors({})
    setBusy(true)
    const body = {
      name,
      fields: fields.map((f) => ({
        ...(f.id ? { id: f.id } : {}),
        type: f.type,
        label: f.label,
        help_text: f.help_text,
        placeholder: f.placeholder,
        required: f.required,
        options: optionsOf(f),
      })),
    }
    try {
      if (isNew) {
        const { form: created } = await api.post('/api/admin/forms', body)
        navigate(`/admin/forms/${created.id}`, { replace: true })
      } else {
        const { form: saved } = await api.put(`/api/admin/forms/${form.id}`, body)
        setFields(saved.fields.map(toEditor)) // pick up the ids of new fields
        setMessage('Saved.')
      }
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields)
        setMessage(err.message)
      } else setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  // The same questions as an applicant will see them. Fields without an id yet get their editor key.
  const previewFields = fields.map((f) => ({
    id: f.key,
    type: f.type,
    label: f.label || '(untitled question)',
    help_text: f.help_text || null,
    placeholder: f.placeholder || null,
    required: f.required,
    options: optionsOf(f),
  }))

  return (
    <>
      <p><Link to="/admin/forms">← All forms</Link></p>
      <h1>{isNew ? 'New form' : 'Edit form'}</h1>
      <form className="admin-form" onSubmit={save} noValidate>
        <div className="admin-card">
          <Field id="form-name" label="Form name" hint="Only you see this name." error={errors.name}>
            <input id="form-name" type="text" maxLength={120} required value={name} onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(errors.name)} />
          </Field>
        </div>

        <ol className="admin-fields">
          {fields.map((field, i) => {
            const err = (key) => errors[`fields.${i}.${key}`]
            const id = (key) => `field-${field.key}-${key}`
            return (
              <li key={field.key} className="admin-card admin-field-card">
                <h2>Question {i + 1}</h2>
                <div className="admin-two">
                  <Field id={id('type')} label="Type" error={err('type')}>
                    <select id={id('type')} value={field.type} onChange={(e) => change(i, { type: e.target.value })}>
                      {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </Field>
                  <Field id={id('label')} label="Label (the question)" error={err('label')}>
                    <input id={id('label')} type="text" maxLength={200} value={field.label} onChange={(e) => change(i, { label: e.target.value })} aria-invalid={Boolean(err('label'))} />
                  </Field>
                </div>
                <div className="admin-two">
                  <Field id={id('help')} label="Help text (optional)" error={err('help_text')}>
                    <input id={id('help')} type="text" maxLength={300} value={field.help_text} onChange={(e) => change(i, { help_text: e.target.value })} />
                  </Field>
                  <Field id={id('ph')} label="Placeholder (optional)" error={err('placeholder')}>
                    <input id={id('ph')} type="text" maxLength={200} value={field.placeholder} onChange={(e) => change(i, { placeholder: e.target.value })} />
                  </Field>
                </div>
                {isChoice(field.type) && (
                  <Field id={id('options')} label="Options (one per line)" hint="At least two." error={err('options')}>
                    <textarea id={id('options')} rows={4} value={field.optionsText} onChange={(e) => change(i, { optionsText: e.target.value })} aria-invalid={Boolean(err('options'))} />
                  </Field>
                )}
                <label className="admin-check">
                  <input type="checkbox" checked={field.required} onChange={(e) => change(i, { required: e.target.checked })} /> Required
                </label>
                <div className="admin-actions">
                  <button type="button" className="admin-btn admin-btn-ghost" onClick={() => move(i, -1)} disabled={i === 0}>Move up</button>
                  <button type="button" className="admin-btn admin-btn-ghost" onClick={() => move(i, 1)} disabled={i === fields.length - 1}>Move down</button>
                  <button type="button" className="admin-btn admin-btn-danger" onClick={() => remove(i)}>Remove</button>
                </div>
              </li>
            )
          })}
        </ol>
        {errors.fields && <p className="admin-error" role="alert">{errors.fields}</p>}

        <div className="admin-row">
          <button type="button" className="admin-btn admin-btn-ghost" onClick={add}>Add a question</button>
          <button type="submit" className="admin-btn" disabled={busy}>{busy ? 'Saving…' : 'Save form'}</button>
        </div>
        {message && <p role={Object.keys(errors).length ? 'alert' : 'status'} className={Object.keys(errors).length ? 'admin-error' : 'admin-note'}>{message}</p>}
      </form>

      <section className="admin-card admin-preview-form" aria-labelledby="preview-heading">
        <h2 id="preview-heading">Preview (what an applicant sees)</h2>
        {previewFields.length === 0 ? (
          <p>Add a question to see the preview.</p>
        ) : (
          <ApplicationForm key={JSON.stringify(previewFields)} fields={previewFields} preview />
        )}
      </section>
    </>
  )
}

function EditExisting({ id }) {
  const { data, error, loading } = useLoad(`/api/admin/forms/${id}`)
  if (error) return <LoadError error={error} />
  if (loading || !data) return <p role="status">Loading…</p>
  return <FormBuilder key={data.form.id} form={data.form} />
}

export default function FormEdit() {
  const { id } = useParams()
  return id ? <EditExisting id={id} /> : <FormBuilder />
}
