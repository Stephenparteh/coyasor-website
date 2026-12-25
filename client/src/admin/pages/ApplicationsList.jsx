import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import useLoad from '../useLoad'
import { Empty, Label, LoadError, Loading, PageHead } from '../ui'
import { STATUSES, statusLabel, statusTone } from '../statuses'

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
      <PageHead title="Applications" />
      <div className="adm-filters">
        <div className="adm-field">
          <label htmlFor="filter-program">Program</label>
          <select id="filter-program" value={programId} onChange={setFilter('program_id')}>
            <option value="">All programs</option>
            {(programs.data?.programs ?? []).map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </div>
        <div className="adm-field">
          <label htmlFor="filter-status">Status</label>
          <select id="filter-status" value={status} onChange={setFilter('status')}>
            <option value="">Any status</option>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        {programId ? (
          <a className="adm-btn adm-btn--secondary" href={`/api/admin/applications/export.csv?program_id=${programId}`}>Export this program as CSV</a>
        ) : (
          <p className="adm-hint" style={{ margin: 0 }}>Choose a program to export its applications as CSV.</p>
        )}
      </div>

      {loading || !data ? (
        <Loading />
      ) : data.applications.length === 0 ? (
        <Empty>No applications match. Applications appear here when someone applies to an open program.</Empty>
      ) : (
        <>
          <div className="adm-table-wrap">
            <table className="adm-table">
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
                    <td data-label="Applicant">
                      <span>
                        <Link className="adm-list-title" to={`/admin/applications/${a.id}`}>{a.applicant}</Link>
                        {a.applicant_email && <span className="adm-list-meta">{a.applicant_email}</span>}
                      </span>
                    </td>
                    <td data-label="Program">{a.program_title}</td>
                    <td data-label="Status"><Label tone={statusTone[a.status]}>{statusLabel(a.status)}</Label></td>
                    <td data-label="Received">{when(a.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="adm-actions" style={{ justifyContent: 'space-between' }}>
            <p className="adm-hint" style={{ margin: 0 }}>Showing {offset + 1}–{offset + data.applications.length} of {data.total}</p>
            <div className="adm-actions">
              <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 50))}>Previous</button>
              <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" disabled={offset + 50 >= data.total} onClick={() => setOffset(offset + 50)}>Next</button>
            </div>
          </div>
        </>
      )}
    </>
  )
}
