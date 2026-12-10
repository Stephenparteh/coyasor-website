import { useState } from 'react'
import { newsletter } from '../../data/newsletter'
import './Newsletter.css'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  // Front end only for now. TODO: send to the backend once /server exists.
  const handleSubmit = (e) => {
    e.preventDefault()
    setMessage(newsletter.notConnected)
  }

  return (
    <section className="newsletter" aria-labelledby="newsletter-heading">
      <div className="container center">
        <h2 id="newsletter-heading">{newsletter.heading}</h2>
        <p>{newsletter.text}</p>
        <form className="newsletter-form" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="newsletter-email">
            {newsletter.inputLabel}
          </label>
          <input
            id="newsletter-email"
            type="email"
            required
            autoComplete="email"
            placeholder={newsletter.placeholder}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setMessage('')
            }}
          />
          <button type="submit" className="btn btn-primary">
            {newsletter.button}
          </button>
        </form>
        <p className="newsletter-message" role="status">
          {message}
        </p>
      </div>
    </section>
  )
}
