import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../../lib/api'
import useLoad from '../useLoad'
import { LoadError } from '../ui'

export default function FormsList() {
  const navigate = useNavigate()
  const { data, error, loading, reload } = useLoad('/api/admin/forms')
  const [message, setMessage] = useState('')

  const duplicate = async (form) => {
    setMessage('')
    try {
      const { form: copy } = await api.post(`/api/admin/forms/${form.id}/duplicate`)
      navigate(`/admin/forms/${copy.id}`)
    } catch (err) {
      setMessage(err.message)
    }
  }

  const remove = async (form) => {
    if (!window.confirm(`Delete the form "${form.name}"? This cannot be undone.`)) return
    setMessage('')
    try {
      await api.delete(`/api/admin/forms/${form.id}`)
      setMessage(`Deleted "${form.name}".`)
      reload()
    } catch (err) {
      setMessage(err.message) // for example: it already has applications
    }
  }

  if (error) return <LoadError error={error} />
  return (
    <>
      <div className="admin-row">
        <h1>Forms</h1>
        <Link className="admin-btn" to="/admin/forms/new">New form</Link>
      </div>
      <p className="admin-hint">An application form is attached to a program on the program's edit page. One form can be used by many programs.</p>
      {message && <p role="status" className="admin-note">{message}</p>}
      {loading || !data ? (
        <p role="status">Loading…</p>
      ) : data.forms.length === 0 ? (
        <p>No forms yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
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
                  <td><Link to={`/admin/forms/${form.id}`}>{form.name}</Link></td>
                  <td>{form.field_count}</td>
                  <td>{form.program_count} program{form.program_count === 1 ? '' : 's'}</td>
                  <td className="admin-actions">
                    <Link to={`/admin/forms/${form.id}`}>Edit</Link>
                    <button type="button" className="admin-btn admin-btn-ghost" onClick={() => duplicate(form)}>Duplicate</button>
                    <button type="button" className="admin-btn admin-btn-danger" onClick={() => remove(form)}>Delete</button>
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
