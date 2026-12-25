import { Link, useParams } from 'react-router'
import usePageMeta from '../hooks/usePageMeta'
import { pages, programsPage } from '../data/pages'
import { useProgram } from '../hooks/usePrograms'
import { formatDeadline, programsSection } from '../data/programs'
import PageHeader from '../components/ui/PageHeader'
import ApplicationForm from '../components/ui/ApplicationForm'
import NotFound from './NotFound'
import './ProgramDetail.css'

export default function ProgramDetail() {
  const { slug } = useParams()
  const { status, program } = useProgram(slug)
  usePageMeta(
    program
      ? { title: `${program.title} | COYASOR Liberia`, description: program.summary }
      : pages.notFound,
  )
  if (status === 'notfound') return <NotFound />
  if (status === 'loading' || status === 'error') {
    return (
      <section className="section">
        <div className="container narrow">
          <p role={status === 'error' ? 'alert' : 'status'}>
            {status === 'error' ? programsPage.errorMessage : programsPage.loadingMessage}
          </p>
          <Link to="/programs">{programsPage.backLabel}</Link>
        </div>
      </section>
    )
  }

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
            {!open ? (
              <p>{programsPage.closedMessage}</p>
            ) : program.form ? (
              <ApplicationForm fields={program.form.fields} programSlug={program.slug} />
            ) : (
              <p>{programsPage.notOpenYet}</p>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
