import usePageMeta from '../hooks/usePageMeta'
import { usePrograms } from '../hooks/usePrograms'
import { pages, programsPage } from '../data/pages'
import PageHeader from '../components/ui/PageHeader'
import ProgramCard from '../components/ui/ProgramCard'

export default function Programs() {
  const page = pages.programs
  usePageMeta(page)
  const { status, programs } = usePrograms()
  return (
    <>
      <PageHeader title={page.heading} subtitle={page.subtitle} image={page.image} />
      <section className="section" aria-label="All programs">
        {/* The sample note shows only when the API cannot be reached and the built-in examples are used. */}
        {status === 'offline' && (
          <div className="container">
            <p className="sample-note">{programsPage.sampleNote}</p>
          </div>
        )}
        {status === 'loading' && (
          <p className="container" role="status">
            {programsPage.loadingMessage}
          </p>
        )}
        {status === 'error' && (
          <p className="container" role="alert">
            {programsPage.errorMessage}
          </p>
        )}
        {status === 'ready' && programs.length === 0 && (
          <p className="container" role="status">
            {programsPage.emptyMessage}
          </p>
        )}
        {programs.length > 0 && (
          <div className="container grid grid-3">
            {programs.map((program) => (
              <ProgramCard key={program.id} program={program} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
