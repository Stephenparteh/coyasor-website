import { usePrograms } from '../../hooks/usePrograms'
import { programsSection } from '../../data/programs'
import { programsPage } from '../../data/pages'
import ProgramCard from '../ui/ProgramCard'
import SectionHeading from '../ui/SectionHeading'

const HOME_COUNT = 3

export default function OpenPrograms() {
  const { heading } = programsSection
  const { status, programs } = usePrograms()
  const open = programs.filter((p) => p.status === 'open').slice(0, HOME_COUNT)
  return (
    <section className="section" aria-labelledby="programs-heading">
      <div className="container">
        <SectionHeading heading={heading} id="programs-heading" />
        {status === 'ready' && open.length === 0 && <p className="center">{programsPage.emptyMessage}</p>}
        <div className="grid grid-3">
          {open.map((program) => (
            <ProgramCard key={program.id} program={program} />
          ))}
        </div>
      </div>
    </section>
  )
}
