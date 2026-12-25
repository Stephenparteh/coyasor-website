import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../../lib/api'
import useLoad from '../useLoad'
import { ConfirmDelete, Empty, LoadError, Loading, Notice, PageHead } from '../ui'

export default function FormsList() {
  const navigate = useNavigate()
  const { data, error, loading, reload } = useLoad('/api/admin/forms')
  const [message, setMessage] = useState({ kind: 'success', text: '' })

  const duplicate = async (form) => {
    setMessage({ kind: 'success', text: '' })
    try {
      const { form: copy } = await api.post(`/api/admin/forms/${form.id}/duplicate`)
      navigate(`/admin/forms/${copy.id}`)
    } catch (err) {
      setMessage({ kind: 'error', text: err.message })
    }
  }

  const remove = async (form) => {
    setMessage({ kind: 'success', text: '' })
    try {
      await api.delete(`/api/admin/forms/${form.id}`)
      setMessage({ kind: 'success', text: `Deleted "${form.name}".` })
      reload()
    } catch (err) {
      setMessage({ kind: 'error', text: err.message }) // for example: it already has applications
    }
  }

  if (error) return <LoadError error={error} />
  return (
    <>
      <PageHead title="Forms">
        <Link className="adm-btn adm-btn--primary" to="/admin/forms/new">New form</Link>
      </PageHead>
      <p className="adm-hint" style={{ marginTop: '-1rem', marginBottom: '1.25rem' }}>A form is attached to a program on the program's edit page. One form can be used by many programs.</p>
      <Notice kind={message.kind}>{message.text}</Notice>
      {loading || !data ? (
        <Loading />
      ) : data.forms.length === 0 ? (
        <Empty>No forms yet. Create one with “New form”, then attach it to a program.</Empty>
      ) : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Questions</th>
                <th scope="col">Used by</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {data.forms.map((form) => (
                <tr key={form.id}>
                  <td data-label="Name"><Link className="adm-list-title" to={`/admin/forms/${form.id}`}>{form.name}</Link></td>
                  <td data-label="Questions">{form.field_count}</td>
                  <td data-label="Used by">{form.program_count} program{form.program_count === 1 ? '' : 's'}</td>
                  <td>
                    <span className="adm-actions">
                      <Link className="adm-btn adm-btn--secondary adm-btn--sm" to={`/admin/forms/${form.id}`}>Edit<span className="sr-only"> {form.name}</span></Link>
                      <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" onClick={() => duplicate(form)} aria-label={`Duplicate ${form.name}`}>Duplicate</button>
                      <ConfirmDelete what={`"${form.name}"`} onConfirm={() => remove(form)} />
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
