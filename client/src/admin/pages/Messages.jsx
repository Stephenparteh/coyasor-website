import { useState } from 'react'
import { api } from '../../lib/api'
import useLoad from '../useLoad'
import { LoadError } from '../ui'

const when = (iso) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export default function Messages() {
  const { data, error, loading, reload } = useLoad('/api/admin/messages?limit=200')
  const [openId, setOpenId] = useState(null)
  const [note, setNote] = useState('')

  const run = async (action) => {
    setNote('')
    try {
      await action()
      reload()
    } catch (err) {
      setNote(err.message)
    }
  }
  const setRead = (m, is_read) => run(() => api.patch(`/api/admin/messages/${m.id}`, { is_read }))
  const remove = (m) => {
    if (!window.confirm(`Delete the message from ${m.name}? This cannot be undone.`)) return
    setOpenId(null)
    run(() => api.delete(`/api/admin/messages/${m.id}`))
  }
  const toggle = (m) => {
    const opening = openId !== m.id
    setOpenId(opening ? m.id : null)
    if (opening && !m.is_read) setRead(m, true) // opening a message marks it read
  }

  if (error) return <LoadError error={error} />
  return (
    <>
      <h1>Messages</h1>
      {note && <p className="admin-error" role="alert">{note}</p>}
      {loading || !data ? (
        <p role="status">Loading…</p>
      ) : data.messages.length === 0 ? (
        <p>No messages yet.</p>
      ) : (
        <ul className="admin-messages">
          {data.messages.map((m) => (
            <li key={m.id} className={`admin-card admin-message${m.is_read ? '' : ' is-unread'}`}>
              <button type="button" className="admin-message-head" aria-expanded={openId === m.id} aria-controls={`message-${m.id}`} onClick={() => toggle(m)}>
                <span className="admin-message-subject">
                  {!m.is_read && <span className="admin-badge">New</span>} {m.subject}
                </span>
                <span className="admin-hint">{m.name} · {when(m.created_at)}</span>
              </button>
              {openId === m.id && (
                <div id={`message-${m.id}`} className="admin-message-body">
                  <p><strong>From:</strong> {m.name} (<a href={`mailto:${m.email}`}>{m.email}</a>)</p>
                  <p className="admin-pre">{m.message}</p>
                  <div className="admin-row">
                    <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setRead(m, !m.is_read)}>
                      Mark as {m.is_read ? 'unread' : 'read'}
                    </button>
                    <button type="button" className="admin-btn admin-btn-danger" onClick={() => remove(m)}>Delete</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
