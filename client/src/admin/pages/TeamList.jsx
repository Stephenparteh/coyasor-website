import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../lib/api'
import useLoad from '../useLoad'
import { ConfirmDelete, Empty, Label, LoadError, Loading, Notice, PageHead } from '../ui'

const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

export default function TeamList() {
  const { data, error, loading, reload } = useLoad('/api/admin/team')
  const [message, setMessage] = useState({ kind: 'success', text: '' })

  const run = async (action, success) => {
    setMessage({ kind: 'success', text: '' })
    try {
      await action()
      if (success) setMessage({ kind: 'success', text: success })
      reload()
    } catch (err) {
      setMessage({ kind: 'error', text: err.message })
    }
  }
  const move = (m, direction, position) =>
    run(() => api.post(`/api/admin/team/${m.id}/move`, { direction }), `${m.name} moved ${direction} to position ${position}.`)
  const toggle = (m) =>
    run(() => api.patch(`/api/admin/team/${m.id}`, { visible: !m.visible }), `${m.name} is now ${m.visible ? 'hidden' : 'shown'} on the website.`)
  const remove = (m) => run(() => api.delete(`/api/admin/team/${m.id}`), `Deleted ${m.name}.`)

  if (error) return <LoadError error={error} />
  const members = data?.members ?? []
  return (
    <>
      <PageHead title="Team">
        <Link className="adm-btn adm-btn--primary" to="/admin/team/new">Add team member</Link>
      </PageHead>
      <p className="adm-hint" style={{ marginTop: '-1rem', marginBottom: '1.25rem' }}>
        Members appear on the Team page in this order. Hidden members are kept here but not shown on the website.
      </p>
      <Notice kind={message.kind}>{message.text}</Notice>
      {loading || !data ? (
        <Loading />
      ) : members.length === 0 ? (
        <Empty>No team members yet. The website shows its built-in team until you add one here.</Empty>
      ) : (
        <ol className="adm-list">
          {members.map((m, i) => (
            <li key={m.id}>
              {m.photo ? <img className="adm-thumb" src={m.photo} alt="" width="52" height="52" /> : <span className="adm-thumb adm-thumb--initials" aria-hidden="true">{initials(m.name)}</span>}
              <span className="adm-list-main">
                <Link className="adm-list-title" to={`/admin/team/${m.id}`}>{m.name}</Link>
                <span className="adm-list-meta">{m.role}</span>
              </span>
              <Label tone={m.visible ? 'good' : 'muted'}>{m.visible ? 'Shown' : 'Hidden'}</Label>
              <span className="adm-actions">
                <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" disabled={i === 0} onClick={() => move(m, 'up', i)} aria-label={`Move ${m.name} up`}>Move up</button>
                <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" disabled={i === members.length - 1} onClick={() => move(m, 'down', i + 2)} aria-label={`Move ${m.name} down`}>Move down</button>
                <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" onClick={() => toggle(m)} aria-label={`${m.visible ? 'Hide' : 'Show'} ${m.name}`}>{m.visible ? 'Hide' : 'Show'}</button>
                <Link className="adm-btn adm-btn--secondary adm-btn--sm" to={`/admin/team/${m.id}`}>Edit<span className="sr-only"> {m.name}</span></Link>
                <ConfirmDelete what={m.name} onConfirm={() => remove(m)} />
              </span>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
