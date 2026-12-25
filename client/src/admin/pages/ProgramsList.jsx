import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../lib/api'
import useLoad from '../useLoad'
import { LoadError } from '../ui'

const STATUS = { draft: 'Draft', open: 'Open', closed: 'Closed' }

export default function ProgramsList() {
  const { data, error, loading, reload } = useLoad('/api/admin/programs')
  const [message, setMessage] = useState('')

  const remove = async (program) => {
    if (!window.confirm(`Delete "${program.title}"? This cannot be undone.`)) return
    try {
      await api.delete(`/api/admin/programs/${program.id}`)
      setMessage(`Deleted "${program.title}".`)
      reload()
    } catch (err) {
      setMessage(err.message)
    }
  }

  if (error) return <LoadError error={error} />
  return (
    <>
      <div className="admin-row">
        <h1>Programs</h1>
        <Link className="admin-btn" to="/admin/programs/new">New program</Link>
      </div>
      {message && <p role="status" className="admin-note">{message}</p>}
      {loading || !data ? (
        <p role="status">Loading…</p>
      ) : data.programs.length === 0 ? (
        <p>No programs yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th scope="col">Title</th><th scope="col">Status</th><th scope="col">Deadline</th><th scope="col"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {data.programs.map((p) => (
                <tr key={p.id}>
                  <td><Link to={`/admin/programs/${p.id}`}>{p.title}</Link><br /><span className="admin-hint">/programs/{p.slug}</span></td>
                  <td>
                    {STATUS[p.status]}
                    {p.status === 'open' && p.closed && <span className="admin-hint"> (deadline passed)</span>}
                  </td>
                  <td>{p.deadline || '—'}</td>
                  <td className="admin-actions">
                    <Link to={`/admin/programs/${p.id}`}>Edit</Link>
                    <button type="button" className="admin-btn admin-btn-danger" onClick={() => remove(p)}>Delete</button>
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
