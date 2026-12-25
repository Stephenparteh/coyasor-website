import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../lib/api'
import useLoad from '../useLoad'
import { ConfirmDelete, Empty, Label, LoadError, Loading, Notice, PageHead } from '../ui'

const STATUS = { draft: 'Draft', open: 'Open', closed: 'Closed' }
const TONE = { draft: 'muted', open: 'good', closed: 'bad' }

export default function ProgramsList() {
  const { data, error, loading, reload } = useLoad('/api/admin/programs')
  const [message, setMessage] = useState({ kind: 'success', text: '' })

  const remove = async (program) => {
    try {
      await api.delete(`/api/admin/programs/${program.id}`)
      setMessage({ kind: 'success', text: `Deleted "${program.title}".` })
      reload()
    } catch (err) {
      setMessage({ kind: 'error', text: err.message })
    }
  }

  if (error) return <LoadError error={error} />
  return (
    <>
      <PageHead title="Programs">
        <Link className="adm-btn adm-btn--primary" to="/admin/programs/new">New program</Link>
      </PageHead>
      <Notice kind={message.kind}>{message.text}</Notice>
      {loading || !data ? (
        <Loading />
      ) : data.programs.length === 0 ? (
        <Empty>No programs yet. Create the first one with “New program”.</Empty>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr><th scope="col">Title</th><th scope="col">Status</th><th scope="col">Deadline</th><th scope="col"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {data.programs.map((p) => (
                <tr key={p.id}>
                  <td data-label="Title">
                    <span><Link className="adm-list-title" to={`/admin/programs/${p.id}`}>{p.title}</Link><span className="adm-list-meta">/programs/{p.slug}</span></span>
                  </td>
                  <td data-label="Status">
                    <span>
                      <Label tone={TONE[p.status]}>{STATUS[p.status]}</Label>
                      {p.status === 'open' && p.closed && <span className="adm-list-meta">Deadline passed</span>}
                    </span>
                  </td>
                  <td data-label="Deadline">{p.deadline || '—'}</td>
                  <td>
                    <span className="adm-actions">
                      <Link className="adm-btn adm-btn--secondary adm-btn--sm" to={`/admin/programs/${p.id}`}>Edit<span className="sr-only"> {p.title}</span></Link>
                      <ConfirmDelete what={`"${p.title}"`} onConfirm={() => remove(p)} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
