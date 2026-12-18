import { Link, useParams } from 'react-router'
import usePageMeta from '../hooks/usePageMeta'
import { pages, programsPage } from '../data/pages'
import { formatDeadline, programs, programsSection } from '../data/programs'
import PageHeader from '../components/ui/PageHeader'
import NotFound from './NotFound'
import './ProgramDetail.css'

export default function ProgramDetail() {
  const { slug } = useParams()
  const program = programs.find((p) => p.slug === slug)
  usePageMeta(
    program
      ? { title: `${program.title} | COYASOR Liberia`, description: program.summary }
      : pages.notFound,
  )
  if (!program) return <NotFound />

  const open = program.status === 'open'
  return (
    <>
      <PageHeader title={program.title} subtitle={program.summary} image={pages.programs.image} />
      <section className="section">
        <div className="container narrow">
          <Link to="/programs">{programsPage.backLabel}</Link>
          <ul className="program-facts">
            <li>
              <strong>Status:</strong> {programsSection.statusLabels[program.status]}
            </li>
            <li>
              <strong>{programsPage.deadlineLabel}:</strong> {formatDeadline(program.deadline)}
            </li>
          </ul>
          {program.description.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
          <div className="card card-body program-apply">
            <h2>{programsPage.applyHeading}</h2>
            {/* TODO: the form builder will replace this message. */}
            <p>{open ? programsPage.formComingSoon : programsPage.closedMessage}</p>
          </div>
        </div>
      </section>
    </>
  )
}
