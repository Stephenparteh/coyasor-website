import { Link } from 'react-router'
import { defaultProgramImage, formatDeadline, programsSection } from '../../data/programs'
import Photo from './Photo'
import './ProgramCard.css'

export default function ProgramCard({ program }) {
  const { applyLabel, closedLabel, deadlineLabel, statusLabels } = programsSection
  const open = program.status === 'open'
  return (
    <article className="card program-card">
      <div className="program-media">
        <Photo
          className={`card-image${open ? '' : ' program-photo-closed'}`}
          image={program.image ?? defaultProgramImage}
        />
        <p className={`program-status program-status-${program.status}`}>{statusLabels[program.status]}</p>
      </div>
      <div className="card-body">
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
