import { useState } from 'react'
import { contactPage } from '../../data/contact'
import { site } from '../../data/site'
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
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  const update = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    if (errors[field]) setErrors((errs) => ({ ...errs, [field]: undefined }))
  }

  // TODO: connect to the backend (POST to /server) once it exists. Front end only for now.
  const handleSubmit = (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) {
      document.getElementById(`contact-${Object.keys(found)[0]}`)?.focus()
      return
    }
    setValues(empty)
    setSent(true)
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
      <button type="submit" className="btn btn-primary">
        {contactPage.submit}
      </button>
    </form>
  )
}