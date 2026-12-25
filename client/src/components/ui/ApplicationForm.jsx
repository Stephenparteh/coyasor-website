import { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { programsPage } from '../../data/pages'
import './ContactForm.css'
import './ApplicationForm.css'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const INPUT_TYPE = { text: 'text', email: 'email', phone: 'tel', number: 'number', date: 'date' }

const emptyValue = (field) => (field.type === 'checkboxes' ? [] : '')

// Quick checks so people see problems at once. The server checks everything again and has the final say.
function validate(fields, values) {
  const errors = {}
  for (const field of fields) {
    const value = values[field.id]
    const blank = Array.isArray(value) ? value.length === 0 : String(value ?? '').trim() === ''
    if (blank) {
      if (field.required) errors[field.id] = 'This question is required.'
    } else if (field.type === 'email' && !EMAIL.test(String(value).trim())) errors[field.id] = 'Enter a valid email address.'
    else if (field.type === 'number' && !Number.isFinite(Number(value))) errors[field.id] = 'Enter a number.'
  }
  return errors
}

// Renders the questions of one form. `onSubmit(answers, website)` sends them (the program page posts to the API).
// `preview` shows the same form inside the admin form builder, with sending switched off.
export default function ApplicationForm({ fields, programSlug, preview = false }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.id, emptyValue(f)])))
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [serverError, setServerError] = useState('')
  const [done, setDone] = useState(false)

  const set = (id, value) => {
    setValues((v) => ({ ...v, [id]: value }))
    setErrors((e) => ({ ...e, [id]: undefined }))
  }

  const focusFirst = (found) => {
    const id = fields.find((f) => found[f.id])?.id
    if (id !== undefined) document.getElementById(`apply-${id}`)?.focus()
  }

  const submit = async (e) => {
    e.preventDefault()
    if (preview) return
    setServerError('')
    const found = validate(fields, values)
    setErrors(found)
    if (Object.keys(found).length) return focusFirst(found)
    setSending(true)
    try {
      await api.post(`/api/programs/${encodeURIComponent(programSlug)}/apply`, {
        answers: values,
        website: e.currentTarget.elements.website.value, // hidden spam trap
      })
      setDone(true)
    } catch (err) {
      if (err instanceof ApiError && err.fields && Object.keys(err.fields).length) {
        setErrors(err.fields)
        setServerError(programsPage.applyFixErrors)
        focusFirst(err.fields)
      } else if (err instanceof ApiError && (err.status === 409 || err.status === 429)) setServerError(err.message)
      else setServerError(programsPage.applyServerError)
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <div className="apply-success" role="status">
        <h3>{programsPage.applySuccessTitle}</h3>
        <p>{programsPage.applySuccess}</p>
      </div>
    )
  }

  const describedBy = (field) => [field.help_text && `apply-${field.id}-help`, errors[field.id] && `apply-${field.id}-error`].filter(Boolean).join(' ') || undefined
  const Mark = ({ field }) => (field.required ? (
    <>
      <span aria-hidden="true"> *</span>
      <span className="sr-only"> (required)</span>
    </>
  ) : null)
  const Notes = ({ field }) => (
    <>
      {field.help_text && <p className="apply-help" id={`apply-${field.id}-help`}>{field.help_text}</p>}
      {errors[field.id] && <p className="field-error" id={`apply-${field.id}-error`}>{errors[field.id]}</p>}
    </>
  )

  const renderField = (field) => {
    const invalid = Boolean(errors[field.id])
    const common = { id: `apply-${field.id}`, name: `q${field.id}`, 'aria-invalid': invalid, 'aria-describedby': describedBy(field) }

    if (field.type === 'radio' || field.type === 'yesno' || field.type === 'checkboxes') {
      const options =
        field.type === 'yesno'
          ? [{ value: 'yes', label: programsPage.applyYes }, { value: 'no', label: programsPage.applyNo }]
          : field.options.map((o) => ({ value: o, label: o }))
      const isBoxes = field.type === 'checkboxes'
      return (
        <fieldset key={field.id} className="field apply-group" aria-describedby={describedBy(field)}>
          <legend>
            {field.label}
            <Mark field={field} />
          </legend>
          {options.map((option, index) => (
            <label key={option.value} className="apply-choice">
              <input
                type={isBoxes ? 'checkbox' : 'radio'}
                id={index === 0 ? common.id : undefined}
                name={common.name}
                value={option.value}
                aria-invalid={invalid}
                checked={isBoxes ? values[field.id].includes(option.value) : values[field.id] === option.value}
                onChange={(e) =>
                  isBoxes
                    ? set(field.id, e.target.checked ? [...values[field.id], option.value] : values[field.id].filter((v) => v !== option.value))
                    : set(field.id, option.value)
                }
              />
              {option.label}
            </label>
          ))}
          <Notes field={field} />
        </fieldset>
      )
    }

    return (
      <div key={field.id} className="field">
        <label htmlFor={common.id}>
          {field.label}
          <Mark field={field} />
        </label>
        {field.type === 'textarea' ? (
          <textarea {...common} rows={5} maxLength={5000} placeholder={field.placeholder || undefined} value={values[field.id]} onChange={(e) => set(field.id, e.target.value)} />
        ) : field.type === 'dropdown' ? (
          <select {...common} value={values[field.id]} onChange={(e) => set(field.id, e.target.value)}>
            <option value="">{programsPage.applyChoose}</option>
            {field.options.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        ) : (
          <input
            {...common}
            type={INPUT_TYPE[field.type] ?? 'text'}
            {...(field.type === 'number' ? { step: 'any' } : { maxLength: field.type === 'email' ? 200 : 500 })}
            placeholder={field.placeholder || undefined}
            value={values[field.id]}
            onChange={(e) => set(field.id, e.target.value)}
          />
        )}
        <Notes field={field} />
      </div>
    )
  }

  return (
    <form className="contact-form apply-form" onSubmit={submit} noValidate>
      {fields.some((f) => f.required) && <p className="apply-help">{programsPage.applyRequiredHint}</p>}
      {fields.map(renderField)}
      {/* Spam trap: hidden from people, filled in by bots. The server drops applications that fill it. */}
      <div className="field-trap" aria-hidden="true">
        <label htmlFor="apply-website">Website</label>
        <input id="apply-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      {serverError && <p className="field-error" role="alert">{serverError}</p>}
      <button type="submit" className="btn btn-primary" disabled={sending || preview}>
        {sending ? programsPage.applySending : programsPage.applySubmit}
      </button>
    </form>
  )
}
