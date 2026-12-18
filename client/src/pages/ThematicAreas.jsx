import { Link } from 'react-router'
import usePageMeta from '../hooks/usePageMeta'
import { pages } from '../data/pages'
import { themes } from '../data/themes'
import { themeImage } from '../data/themeImages'
import PageHeader from '../components/ui/PageHeader'
import Photo from '../components/ui/Photo'
import './ThematicAreas.css'

export default function ThematicAreas() {
  const page = pages.thematicAreas
  usePageMeta(page)
  return (
    <>
      <PageHeader title={page.heading} subtitle={page.subtitle} image={page.image} />
      <section className="section" aria-label="Thematic areas">
        <div className="container theme-rows">
          {themes.map((theme, index) => (
            <article key={theme.slug} className={`theme-row${index % 2 === 1 ? ' is-flipped' : ''}`}>
              <div className="theme-row-photo">
                <Photo image={themeImage(theme)} />
              </div>
              <div className="theme-row-text">
                <h2>
                  <Link to={theme.path}>{theme.title}</Link>
                </h2>
                <p>{theme.summary ?? theme.subtitle}</p>
                <Link
                  className="theme-row-link"
                  to={theme.path}
                  aria-label={`Learn more about ${theme.title}`}
                >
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