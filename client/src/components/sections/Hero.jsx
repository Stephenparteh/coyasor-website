import { Link } from 'react-router'
import { hero, heroPhotos } from '../../data/hero'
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
      <div className="container hero-grid">
        <div>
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

        <div className="mosaic">
          {heroPhotos.map((photo, i) => (
            <Link key={photo.to} className="mosaic-tile" to={photo.to}>
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                style={{ objectPosition: photo.position }}
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : 'auto'}
              />
              <span className="mosaic-chip">{photo.caption}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
