import { Link } from 'react-router'
import { callToAction } from '../../data/about'
import './CallToAction.css'

export default function CallToAction() {
  const { heading, text, button, secondaryButton } = callToAction
  return (
    <section className="section cta" aria-labelledby="cta-heading">
      <div className="container">
        <div className="cta-card">
          <div className="cta-copy">
            <h2 id="cta-heading">{heading}</h2>
            <p>{text}</p>
          </div>
          <div className="cta-actions">
            <Link className="btn btn-primary" to={button.to}>
              {button.label}
            </Link>
            {secondaryButton && (
              <Link className="btn btn-outline" to={secondaryButton.to}>
                {secondaryButton.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}