import usePageMeta from '../hooks/usePageMeta'
import { pages, programsPage } from '../data/pages'
import { programs } from '../data/programs'
import PageHeader from '../components/ui/PageHeader'
import ProgramCard from '../components/ui/ProgramCard'

export default function Programs() {
  const page = pages.programs
  usePageMeta(page)
  return (
    <>
      <PageHeader title={page.heading} subtitle={page.subtitle} image={page.image} />
      <section className="section" aria-label="All programs">
        <div className="container">
          <p className="sample-note">{programsPage.sampleNote}</p>
        </div>
        <div className="container grid grid-3">
          {programs.map((program) => (
            <ProgramCard key={program.id} program={program} />
          ))}
        </div>
      </section>
    </>
  )
}
