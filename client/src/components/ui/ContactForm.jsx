import { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { contactPage } from '../../data/contact'
import { useSite } from '../../hooks/useSiteSettings'
import './ContactForm.css'

const empty = { name: '', email: '', subject: '', message: '' }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const validate = (values) => {
  const errors = {}
  if (!values.name.trim()) errors.name = contactPage.errors.name
  if (!emailPattern.test(values.email.trim())) errors.email = contactPage.errors.email
  if (!values.subject.trim()) errors.subject = contactPage.errors.subject
  if (!values.message.trim()) errors.message = contactPage.errors.message
  return errors
}

export default function ContactForm() {
  const site = useSite()
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [serverError, setServerError] = useState('')

  const update = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    if (errors[field]) setErrors((errs) => ({ ...errs, [field]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) {
      document.getElementById(`contact-${Object.keys(found)[0]}`)?.focus()
      return
    }
    setSending(true)
    try {
      await api.post('/api/contact', {
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
        website: e.currentTarget.elements.website.value, // hidden spam trap
      })
      setValues(empty)
      setSent(true)
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        // The server found a problem with a field: show it on that field.
        const fromServer = Object.fromEntries(Object.entries(err.fields).filter(([key]) => key in empty))
        if (Object.keys(fromServer).length) {
          setErrors(fromServer)
          document.getElementById(`contact-${Object.keys(fromServer)[0]}`)?.focus()
          return
        }
      }
      // 429 (too many messages) comes with its own friendly text; anything else gets ours.
      setServerError(err instanceof ApiError && err.status === 429 ? err.message : contactPage.serverError)
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <div className="contact-success" role="status">
        <h3>{contactPage.successTitle}</h3>
        <p>{contactPage.successNotice}</p>
        <p>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </p>
        <button type="button" className="btn btn-primary" onClick={() => setSent(false)}>
          OK
        </button>
      </div>
    )
  }

  const renderField = (field) => {
    const Control = field === 'message' ? 'textarea' : 'input'
    return (
      <div key={field} className="field">
        <label htmlFor={`contact-${field}`}>{contactPage.fields[field]}</label>
        <Control
          id={`contact-${field}`}
          name={field}
          placeholder={contactPage.placeholders[field]}
          value={values[field]}
          onChange={update(field)}
          required
          aria-invalid={Boolean(errors[field])}
          aria-describedby={errors[field] ? `contact-${field}-error` : undefined}
          {...(field === 'message' ? { rows: 4 } : { type: field === 'email' ? 'email' : 'text' })}
          autoComplete={{ name: 'name', email: 'email' }[field]}
        />
        {errors[field] && (
          <p className="field-error" id={`contact-${field}-error`}>
            {errors[field]}
          </p>
        )}
      </div>
    )
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="field-row">
        {renderField('name')}
        {renderField('email')}
      </div>
      {renderField('subject')}
      {renderField('message')}
      {/* Spam trap: hidden from people, filled in by bots. The server drops messages that fill it. */}
      <div className="field-trap" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      {serverError && (
        <p className="field-error" role="alert">
          {serverError}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={sending}>
        {sending ? contactPage.sending : contactPage.submit}
      </button>
    </form>
  )
}