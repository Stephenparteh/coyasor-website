import { Link } from 'react-router'
import usePageMeta from '../hooks/usePageMeta'
import { pages } from '../data/pages'
import { themes } from '../data/themes'
import PageHeader from '../components/ui/PageHeader'
import Photo from '../components/ui/Photo'

export default function ThematicAreas() {
  const page = pages.thematicAreas
  usePageMeta(page)
  return (
    <>
      <PageHeader title={page.heading} subtitle={page.subtitle} image={page.image} />
      <section className="section" aria-label="Thematic areas">
        <div className="container grid grid-2">
          {themes.map((theme) => (
            <article key={theme.slug} className="card">
              <Photo className="card-image" image={theme.image} />
              <div className="card-body">
                <h2 className="card-title">
                  <Link to={theme.path}>{theme.title}</Link>
                </h2>
                <p>{theme.summary}</p>
                <Link className="btn btn-primary" to={theme.path} aria-label={`Learn more about ${theme.title}`}>
                  Learn more
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
