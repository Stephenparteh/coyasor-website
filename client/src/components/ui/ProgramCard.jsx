import { Link } from 'react-router'
import { formatDeadline, programsSection } from '../../data/programs'
import './ProgramCard.css'

export default function ProgramCard({ program }) {
  const { applyLabel, closedLabel, deadlineLabel, statusLabels } = programsSection
  const open = program.status === 'open'
  return (
    <article className="card program-card">
      <img className="card-image" src={program.image.src} alt="" loading="lazy" />
      <div className="card-body">
        <p className={`program-status program-status-${program.status}`}>{statusLabels[program.status]}</p>
        <h3>
          <Link to={`/programs/${program.slug}`}>{program.title}</Link>
        </h3>
        <p>{program.summary}</p>
        <p className="program-deadline">
          {deadlineLabel}: {formatDeadline(program.deadline)}
        </p>
        {open ? (
          <Link
            className="btn btn-primary"
            to={`/programs/${program.slug}`}
            aria-label={`${applyLabel}: ${program.title}`}
          >
            {applyLabel}
          </Link>
        ) : (
          <button type="button" className="btn btn-primary" disabled>
            {closedLabel}
          </button>
        )}
      </div>
    </article>
  )
}
