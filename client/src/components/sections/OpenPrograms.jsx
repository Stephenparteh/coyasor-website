import { Link } from 'react-router'
import { programs, programsSection } from '../../data/programs'
import SectionHeading from '../ui/SectionHeading'
import './OpenPrograms.css'

export default function OpenPrograms() {
  const { eyebrow, heading, applyLabel, deadlineLabel } = programsSection
  return (
    <section className="section" aria-labelledby="programs-heading">
      <div className="container">
        <SectionHeading eyebrow={eyebrow} heading={heading} id="programs-heading" />
        <div className="grid grid-3">
          {programs.map((program) => (
            <article key={program.id} className="card program-card">
              <img className="card-image" src={program.image.src} alt="" loading="lazy" />
              <div className="card-body">
                <h3>{program.title}</h3>
                <p>{program.summary}</p>
                <p className="program-deadline">
                  {deadlineLabel}: {program.deadline}
                </p>
                <Link
                  className="btn btn-primary"
                  to={program.applyTo}
                  aria-label={`${applyLabel}: ${program.title}`}
                >
                  {applyLabel}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
