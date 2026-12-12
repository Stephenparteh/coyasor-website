import { Link } from 'react-router'
import usePageMeta from '../hooks/usePageMeta'
import { pages } from '../data/pages'

export default function NotFound() {
  const page = pages.notFound
  usePageMeta(page)
  return (
    <section className="section">
      <div className="container center">
        <h1>{page.heading}</h1>
        <p>{page.message}</p>
        <Link className="btn btn-primary" to="/">
          {page.homeLabel}
        </Link>
      </div>
    </section>
  )
}
