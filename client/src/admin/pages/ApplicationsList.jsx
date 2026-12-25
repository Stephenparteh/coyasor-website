import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import useLoad from '../useLoad'
import { LoadError } from '../ui'
import { STATUSES, statusLabel } from '../statuses'

const when = (iso) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export default function ApplicationsList() {
  const [params, setParams] = useSearchParams()
  const programId = params.get('program_id') || ''
  const status = params.get('status') || ''
  const programs = useLoad('/api/admin/programs')
  const [offset, setOffset] = useState(0)

  const query = new URLSearchParams({ limit: '50', offset: String(offset) })
  if (programId) query.set('program_id', programId)
  if (status) query.set('status', status)
  const { data, error, loading } = useLoad(`/api/admin/applications?${query}`)

  const setFilter = (key) => (e) => {
    const next = new URLSearchParams(params)
    if (e.target.value) next.set(key, e.target.value)
    else next.delete(key)
    setOffset(0)
    setParams(next, { replace: true })
  }

  if (error) return <LoadError error={error} />
  return (
    <>
      <h1>Applications</h1>
      <div className="admin-card admin-filters">
        <div className="admin-field">
          <label htmlFor="filter-program">Program</label>
          <select id="filter-program" value={programId} onChange={setFilter('program_id')}>
            <option value="">All programs</option>
            {(programs.data?.programs ?? []).map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </div>
        <div className="admin-field">
          <label htmlFor="filter-status">Status</label>
          <select id="filter-status" value={status} onChange={setFilter('status')}>
            <option value="">Any status</option>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        {programId ? (
          <a className="admin-btn" href={`/api/admin/applications/export.csv?program_id=${programId}`}>Export this program as CSV</a>
        ) : (
          <p className="admin-hint">Choose a program to export its applications as CSV.</p>
        )}
      </div>

      {loading || !data ? (
        <p role="status">Loading…</p>
      ) : data.applications.length === 0 ? (
        <p>No applications match.</p>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Applicant</th>
                  <th scope="col">Program</th>
                  <th scope="col">Status</th>
                  <th scope="col">Received</th>
                </tr>
              </thead>
              <tbody>
                {data.applications.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <Link to={`/admin/applications/${a.id}`}>{a.applicant}</Link>
                      {a.applicant_email && <><br /><span className="admin-hint">{a.applicant_email}</span></>}
                    </td>
                    <td>{a.program_title}</td>
                    <td>{a.status === 'new' ? <span className="admin-badge">New</span> : statusLabel(a.status)}</td>
                    <td>{when(a.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="admin-row">
            <p className="admin-hint">Showing {offset + 1}–{offset + data.applications.length} of {data.total}</p>
            <div className="admin-actions">
              <button type="button" className="admin-btn admin-btn-ghost" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 50))}>Previous</button>
              <button type="button" className="admin-btn admin-btn-ghost" disabled={offset + 50 >= data.total} onClick={() => setOffset(offset + 50)}>Next</button>
            </div>
          </div>
        </>
      )}
    </>
  )
}
