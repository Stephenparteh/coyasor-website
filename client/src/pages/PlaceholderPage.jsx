import { Link } from 'react-router'
import { placeholderPage } from '../data/pages'

export default function PlaceholderPage({ title }) {
  return (
    <section className="section">
      <div className="container center">
        <h1>{title}</h1>
        <p>{placeholderPage.message}</p>
        <Link className="btn btn-primary" to="/">
          {placeholderPage.homeLabel}
        </Link>
      </div>
    </section>
  )
}
