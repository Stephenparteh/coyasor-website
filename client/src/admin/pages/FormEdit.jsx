import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api, ApiError } from '../../lib/api'
import ApplicationForm from '../../components/ui/ApplicationForm'
import useLoad from '../useLoad'
import { ConfirmDelete, Empty, Field, LoadError, Loading, Notice, PageHead } from '../ui'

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
  const [selected, setSelected] = useState(0)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState({ kind: 'success', text: '' })
  const [busy, setBusy] = useState(false)
  const editorHeading = useRef(null)

  const index = Math.min(selected, fields.length - 1)
  const field = fields[index]

  const change = (i, patch) => setFields((list) => list.map((f, k) => (k === i ? { ...f, ...patch } : f)))
  const move = (i, step) => {
    const target = i + step
    if (target < 0 || target >= fields.length) return
    setFields((list) => {
      const next = [...list]
      ;[next[i], next[target]] = [next[target], next[i]]
      return next
    })
    setSelected(target)
    setMessage({ kind: 'success', text: `Question moved to position ${target + 1}.` })
  }
  const remove = (i) => {
    setFields((list) => list.filter((_, k) => k !== i))
    setSelected(Math.max(0, i - 1))
  }
  const add = () => {
    setFields((list) => [...list, toEditor({ type: 'text', label: '', required: false })])
    setSelected(fields.length)
    requestAnimationFrame(() => document.getElementById('q-label')?.focus())
  }

  const save = async (e) => {
    e?.preventDefault()
    setMessage({ kind: 'success', text: '' })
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
        setMessage({ kind: 'success', text: 'Saved.' })
      }
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields)
        // Jump to the first question with a problem.
        const bad = Object.keys(err.fields).map((k) => /^fields\.(\d+)\./.exec(k)?.[1]).find((n) => n !== undefined)
        if (bad !== undefined) setSelected(Number(bad))
      }
      setMessage({ kind: 'error', text: err.message })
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
  const typeLabel = (type) => TYPES.find((t) => t.value === type)?.label ?? type
  const err = (key) => errors[`fields.${index}.${key}`]

  return (
    <div>
      <Link className="adm-back" to="/admin/forms">← All forms</Link>
      <PageHead title={isNew ? 'New form' : 'Edit form'}>
        <button type="button" className="adm-btn adm-btn--primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save form'}</button>
      </PageHead>
      <Notice kind={message.kind}>{message.text}</Notice>

      <div className="adm-panel adm-form">
        <Field id="form-name" label="Form name" hint="Only you see this name." error={errors.name}>
          <input id="form-name" type="text" maxLength={120} required value={name} onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby="form-name-hint" />
        </Field>
      </div>
      {errors.fields && <p className="adm-notice adm-notice--error" role="alert">{errors.fields}</p>}

      <div className="adm-builder">
        <section aria-labelledby="q-list-heading">
          <h2 id="q-list-heading" style={{ marginBottom: '0.6rem' }}>Questions</h2>
          {fields.length === 0 ? (
            <Empty>No questions yet. Add the first one.</Empty>
          ) : (
            <ol className="adm-q-list">
              {fields.map((f, i) => (
                <li key={f.key}>
                  <button type="button" className="adm-q-item" aria-current={i === index} onClick={() => setSelected(i)}>
                    <span className="adm-q-num">{i + 1}</span>
                    <span className="adm-q-text">
                      <span className="adm-q-label">{f.label || '(untitled question)'}</span>
                      <span className="adm-q-type">{typeLabel(f.type)}{f.required ? ' · required' : ''}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
          <button type="button" className="adm-btn adm-btn--secondary" onClick={add}>Add a question</button>
        </section>

        <div>
          {field ? (
            <section className="adm-panel" aria-labelledby="q-editor-heading">
              <div className="adm-editor-head">
                <h2 id="q-editor-heading" ref={editorHeading}>Question {index + 1}</h2>
                <div className="adm-actions">
                  <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move question ${index + 1} up`}>Move up</button>
                  <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" onClick={() => move(index, 1)} disabled={index === fields.length - 1} aria-label={`Move question ${index + 1} down`}>Move down</button>
                  <ConfirmDelete label="Remove" what={`question ${index + 1}`} onConfirm={() => remove(index)} />
                </div>
              </div>
              <div className="adm-two">
                <Field id="q-type" label="Type" error={err('type')}>
                  <select id="q-type" value={field.type} onChange={(e) => change(index, { type: e.target.value })}>
                    {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </Field>
                <Field id="q-label" label="Label (the question)" error={err('label')}>
                  <input id="q-label" type="text" maxLength={200} value={field.label} onChange={(e) => change(index, { label: e.target.value })} aria-invalid={Boolean(err('label'))} aria-describedby={err('label') ? 'q-label-error' : undefined} />
                </Field>
              </div>
              <div className="adm-two">
                <Field id="q-help" label="Help text (optional)" error={err('help_text')}>
                  <input id="q-help" type="text" maxLength={300} value={field.help_text} onChange={(e) => change(index, { help_text: e.target.value })} />
                </Field>
                <Field id="q-ph" label="Placeholder (optional)" error={err('placeholder')}>
                  <input id="q-ph" type="text" maxLength={200} value={field.placeholder} onChange={(e) => change(index, { placeholder: e.target.value })} />
                </Field>
              </div>
              {isChoice(field.type) && (
                <Field id="q-options" label="Options (one per line)" hint="At least two." error={err('options')}>
                  <textarea id="q-options" rows={4} value={field.optionsText} onChange={(e) => change(index, { optionsText: e.target.value })} aria-invalid={Boolean(err('options'))} aria-describedby={err('options') ? 'q-options-error' : 'q-options-hint'} />
                </Field>
              )}
              <label className="adm-check">
                <input type="checkbox" checked={field.required} onChange={(e) => change(index, { required: e.target.checked })} /> Required
              </label>
            </section>
          ) : (
            <Empty>Add a question to start building the form.</Empty>
          )}

          <section className="adm-panel" aria-labelledby="preview-heading">
            <h2 id="preview-heading">Preview: what an applicant sees</h2>
            {previewFields.length === 0 ? (
              <p className="adm-hint">Add a question to see the preview.</p>
            ) : (
              <ApplicationForm key={JSON.stringify(previewFields)} fields={previewFields} preview />
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

function EditExisting({ id }) {
  const { data, error, loading } = useLoad(`/api/admin/forms/${id}`)
  if (error) return <LoadError error={error} />
  if (loading || !data) return <Loading />
  return <FormBuilder key={data.form.id} form={data.form} />
}

export default function FormEdit() {
  const { id } = useParams()
  return id ? <EditExisting id={id} /> : <FormBuilder />
}
