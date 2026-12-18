import { Link } from 'react-router'
import { formatDeadline, programsSection } from '../../data/programs'
import Photo from './Photo'
import './ProgramCard.css'

export default function ProgramCard({ program }) {
  const { applyLabel, closedLabel, deadlineLabel, statusLabels } = programsSection
  const open = program.status === 'open'
  return (
    <article className="card program-card">
      {program.image && <Photo className="card-image" image={program.image} />}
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
