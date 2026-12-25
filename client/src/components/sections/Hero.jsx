import { Link } from 'react-router'
import { hero } from '../../data/hero'
import { usePrograms } from '../../hooks/usePrograms'
import { getApplicationNotice } from '../../data/programs'
import './Hero.css'

export default function Hero() {
  const { headline, subline, primary, secondary, background } = hero
  const { programs } = usePrograms()
  const notice = getApplicationNotice(programs)
  const variant = hero.variant ?? 'split' // 'split' | 'layered' | 'full'
  const position =
    variant === 'full' ? background.positionFull ?? '50% 12%' : background.position ?? '45% 55%'

  return (
    <section
      className={`hero hero--${variant}`}
      aria-labelledby="hero-heading"
      style={{ '--hero-pos': position, '--hero-image': `url("${background.src}")` }}
    >
      <div className="hero-text">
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

      <div className="hero-media">
        <img
          src={background.src}
          alt={background.alt ?? ''}
          width={background.width ?? 1600}
          height={background.height ?? 1050}
          fetchPriority="high"
          decoding="async"
        />
      </div>
    </section>
  )
}