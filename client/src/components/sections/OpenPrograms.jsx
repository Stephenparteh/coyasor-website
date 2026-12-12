import { programs, programsSection } from '../../data/programs'
import ProgramCard from '../ui/ProgramCard'
import SectionHeading from '../ui/SectionHeading'

const HOME_COUNT = 3

export default function OpenPrograms() {
  const { eyebrow, heading } = programsSection
  const open = programs.filter((p) => p.status === 'open').slice(0, HOME_COUNT)
  return (
    <section className="section" aria-labelledby="programs-heading">
      <div className="container">
        <SectionHeading eyebrow={eyebrow} heading={heading} id="programs-heading" />
        <div className="grid grid-3">
          {open.map((program) => (
            <ProgramCard key={program.id} program={program} />
          ))}
        </div>
      </div>
    </section>
  )
}
