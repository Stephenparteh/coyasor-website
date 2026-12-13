import { Link } from 'react-router'
import { hero } from '../../data/hero'
import { getApplicationNotice } from '../../data/programs'
import './Hero.css'

export default function Hero() {
  const { headline, subline, primary, secondary, background } = hero
  const notice = getApplicationNotice()

  return (
    <section
      className="hero"
      aria-labelledby="hero-heading"
      style={{ '--hero-image': `url("${background.src}")` }}
    >
      <div className="container">
        <h1 id="hero-heading" className="hero-title">
          {headline}
        </h1>
        <p className="hero-subline">{subline}</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to={primary.to}>
            {primary.label}
          </Link>
          <Link className="btn btn-outline" to={secondary.to}>
            {secondary.label}
          </Link>
        </div>
        {notice && (
          <p className="hero-notice">
            <Link to={notice.to} title={`${notice.prefix}${notice.title}${notice.suffix}`}>
              <span>{notice.prefix}</span>
              <span className="hero-notice-title">{notice.title}</span>
              <span>{notice.suffix}</span>
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}
