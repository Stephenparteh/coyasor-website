import { useState } from 'react'
import { api } from '../../lib/api'
import useLoad from '../useLoad'
import { ConfirmDelete, Empty, Label, LoadError, Loading, Notice, PageHead } from '../ui'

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
      <PageHead title="Messages" />
      <Notice kind="error">{note}</Notice>
      {loading || !data ? (
        <Loading />
      ) : data.messages.length === 0 ? (
        <Empty>No messages yet. Messages sent from the Contact page will appear here.</Empty>
      ) : (
        <ul className="adm-list">
          {data.messages.map((m) => (
            <li key={m.id} style={{ display: 'block', padding: 0 }}>
              <button type="button" className="adm-msg-head" aria-expanded={openId === m.id} aria-controls={`message-${m.id}`} onClick={() => toggle(m)}>
                <span className="adm-list-main">
                  <span className="adm-list-title">{m.subject}</span>
                  <span className="adm-list-meta">{m.name} · {when(m.created_at)}</span>
                </span>
                {m.is_read ? <Label tone="muted">Read</Label> : <Label tone="new">New</Label>}
              </button>
              {openId === m.id && (
                <div id={`message-${m.id}`} className="adm-msg-body">
                  <p><strong>From:</strong> {m.name} (<a href={`mailto:${m.email}`}>{m.email}</a>)</p>
                  <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{m.message}</p>
                  <div className="adm-actions">
                    <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" onClick={() => setRead(m, !m.is_read)}>
                      Mark as {m.is_read ? 'unread' : 'read'}
                    </button>
                    <ConfirmDelete what={`the message from ${m.name}`} onConfirm={() => remove(m)} />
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
