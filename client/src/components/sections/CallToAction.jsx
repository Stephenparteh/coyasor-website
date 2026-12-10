import { Link } from 'react-router'
import { callToAction } from '../../data/about'
import './CallToAction.css'

export default function CallToAction() {
  return (
    <section className="section cta" aria-labelledby="cta-heading">
      <div className="container center">
        <h2 id="cta-heading">{callToAction.heading}</h2>
        <p>{callToAction.text}</p>
        <Link className="btn btn-primary" to={callToAction.button.to}>
          {callToAction.button.label}
        </Link>
      </div>
    </section>
  )
}
