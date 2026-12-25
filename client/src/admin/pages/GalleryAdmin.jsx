import { useEffect, useRef, useState } from 'react'
import { api, ApiError } from '../../lib/api'
import useLoad from '../useLoad'
import { ConfirmDelete, Empty, Field, Label, LoadError, Loading, Notice, PageHead } from '../ui'

const SECTIONS = [
  { value: 'diplomacy', label: 'Diplomacy' },
  { value: 'democracy', label: 'Democracy' },
  { value: 'climate', label: 'Climate Change' },
  { value: 'empowerment', label: 'Empowerment' },
  { value: 'general', label: 'General' },
]
const sectionLabel = (v) => SECTIONS.find((s) => s.value === v)?.label ?? v
const MAX_BYTES = 10 * 1024 * 1024

let counter = 0

// One chosen file waiting for its alt text. The photo is uploaded when the whole batch is saved.
function Pending({ item, onChange, onRemove }) {
  const prefix = `pending-${item.key}`
  return (
    <li className="adm-pending">
      <img src={item.preview} alt="" />
      <div>
        <Field id={`${prefix}-alt`} label="Alt text (required)" hint={`Describe the photo for people who cannot see it. File: ${item.file.name}`} error={item.error}>
          <input id={`${prefix}-alt`} type="text" maxLength={200} value={item.alt} onChange={(e) => onChange({ alt: e.target.value, error: '' })} aria-invalid={Boolean(item.error)} aria-describedby={`${prefix}-alt-hint${item.error ? ` ${prefix}-alt-error` : ''}`} />
        </Field>
        <div className="adm-two">
          <Field id={`${prefix}-caption`} label="Caption (optional)">
            <input id={`${prefix}-caption`} type="text" maxLength={300} value={item.caption} onChange={(e) => onChange({ caption: e.target.value })} />
          </Field>
          <Field id={`${prefix}-section`} label="Section">
            <select id={`${prefix}-section`} value={item.section} onChange={(e) => onChange({ section: e.target.value })}>
              {SECTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </Field>
        </div>
        <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" onClick={onRemove}>Remove this photo</button>
      </div>
    </li>
  )
}

function EditRow({ image, onSaved, onCancel }) {
  const [alt, setAlt] = useState(image.alt)
  const [caption, setCaption] = useState(image.caption ?? '')
  const [section, setSection] = useState(image.section)
  const [error, setError] = useState('')
  const save = async (e) => {
    e.preventDefault()
    try {
      await api.patch(`/api/admin/gallery/${image.id}`, { alt, caption, section })
      onSaved('Saved.')
    } catch (err) {
      setError(err instanceof ApiError && err.fields?.alt ? err.fields.alt : err.message)
    }
  }
  const id = `edit-${image.id}`
  return (
    <form className="adm-edit-inline" onSubmit={save} noValidate>
      <Field id={`${id}-alt`} label="Alt text" error={error}>
        <input id={`${id}-alt`} type="text" maxLength={200} value={alt} onChange={(e) => { setAlt(e.target.value); setError('') }} aria-invalid={Boolean(error)} autoFocus />
      </Field>
      <div className="adm-two">
        <Field id={`${id}-caption`} label="Caption (optional)">
          <input id={`${id}-caption`} type="text" maxLength={300} value={caption} onChange={(e) => setCaption(e.target.value)} />
        </Field>
        <Field id={`${id}-section`} label="Section">
          <select id={`${id}-section`} value={section} onChange={(e) => setSection(e.target.value)}>
            {SECTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </Field>
      </div>
      <div className="adm-actions">
        <button type="submit" className="adm-btn adm-btn--primary adm-btn--sm">Save</button>
        <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

export default function GalleryAdmin() {
  const [section, setSection] = useState('')
  const url = `/api/admin/gallery${section ? `?section=${section}` : ''}`
  const { data, error, loading, reload } = useLoad(url)
  const [message, setMessage] = useState({ kind: 'success', text: '' })
  const [pending, setPending] = useState([])
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(null)
  const fileInput = useRef(null)
  const previews = useRef([])

  useEffect(() => () => previews.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const choose = (e) => {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    const tooBig = files.filter((f) => f.size > MAX_BYTES)
    if (tooBig.length) setMessage({ kind: 'error', text: `${tooBig.map((f) => f.name).join(', ')} ${tooBig.length === 1 ? 'is' : 'are'} larger than 10 MB and was skipped.` })
    const items = files
      .filter((f) => f.size <= MAX_BYTES)
      .map((file) => {
        const preview = URL.createObjectURL(file)
        previews.current.push(preview)
        return { key: (counter += 1), file, preview, alt: '', caption: '', section: section || 'general', error: '' }
      })
    setPending((list) => [...list, ...items])
  }
  const change = (key, patch) => setPending((list) => list.map((p) => (p.key === key ? { ...p, ...patch } : p)))

  const saveBatch = async () => {
    setMessage({ kind: 'success', text: '' })
    const missing = pending.filter((p) => !p.alt.trim())
    if (missing.length) {
      setPending((list) => list.map((p) => (p.alt.trim() ? p : { ...p, error: 'Alt text is required for every photo.' })))
      setMessage({ kind: 'error', text: 'Please write alt text for every photo.' })
      document.getElementById(`pending-${missing[0].key}-alt`)?.focus()
      return
    }
    setSaving(true)
    const failed = []
    let added = 0
    for (const item of pending) {
      try {
        const { path } = await api.upload('/api/admin/uploads', item.file)
        await api.post('/api/admin/gallery', { image: path, alt: item.alt.trim(), caption: item.caption, section: item.section })
        added += 1
      } catch (err) {
        failed.push({ ...item, error: `${item.file.name}: ${err.message}` })
      }
    }
    setPending(failed)
    setSaving(false)
    setMessage(failed.length
      ? { kind: 'error', text: `${added} added. ${failed.length} could not be saved; see the messages below.` }
      : { kind: 'success', text: `${added} photo${added === 1 ? '' : 's'} added.` })
    reload()
  }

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

  const images = data?.images ?? []
  const bySection = (s) => images.filter((i) => i.section === s)

  if (error) return <LoadError error={error} />
  return (
    <>
      <PageHead title="Gallery">
        <button type="button" className="adm-btn adm-btn--primary" onClick={() => fileInput.current?.click()}>Upload photos</button>
      </PageHead>
      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={choose} className="sr-only" tabIndex={-1} aria-label="Choose photos to upload" />
      <p className="adm-hint" style={{ marginTop: '-1rem', marginBottom: '1.25rem' }}>
        Photos are shown in the gallery of the matching thematic page. A section with no photos here keeps its built-in photos. JPEG, PNG or WebP, up to 10 MB each. Photos are resized and cleaned automatically.
      </p>
      <Notice kind={message.kind}>{message.text}</Notice>

      {pending.length > 0 && (
        <section className="adm-panel" aria-labelledby="pending-heading">
          <h2 id="pending-heading">Ready to add ({pending.length})</h2>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {pending.map((item) => (
              <Pending key={item.key} item={item} onChange={(patch) => change(item.key, patch)} onRemove={() => setPending((list) => list.filter((p) => p.key !== item.key))} />
            ))}
          </ul>
          <div className="adm-form-actions">
            <button type="button" className="adm-btn adm-btn--primary" onClick={saveBatch} disabled={saving}>{saving ? 'Adding…' : `Add ${pending.length} photo${pending.length === 1 ? '' : 's'}`}</button>
            <button type="button" className="adm-btn adm-btn--secondary" onClick={() => setPending([])} disabled={saving}>Cancel</button>
          </div>
        </section>
      )}

      <div className="adm-filters">
        <div className="adm-field">
          <label htmlFor="gallery-section">Show section</label>
          <select id="gallery-section" value={section} onChange={(e) => setSection(e.target.value)}>
            <option value="">All sections</option>
            {SECTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {loading || !data ? (
        <Loading />
      ) : images.length === 0 ? (
        <Empty>No gallery photos{section ? ` in ${sectionLabel(section)}` : ''} yet. Use “Upload photos” to add some.</Empty>
      ) : (
        SECTIONS.filter((s) => bySection(s.value).length).map((s) => (
          <section key={s.value} aria-labelledby={`sec-${s.value}`}>
            <h2 id={`sec-${s.value}`} style={{ margin: '1rem 0 0.6rem' }}>{s.label}</h2>
            <ol className="adm-list">
              {bySection(s.value).map((img, i, list) => (
                <li key={img.id}>
                  <img className="adm-thumb" src={img.image} alt="" width="52" height="52" />
                  <span className="adm-list-main">
                    <span className="adm-list-title">{img.alt}</span>
                    {img.caption && <span className="adm-list-meta">{img.caption}</span>}
                  </span>
                  <Label tone={img.visible ? 'good' : 'muted'}>{img.visible ? 'Shown' : 'Hidden'}</Label>
                  <span className="adm-actions">
                    <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" disabled={i === 0} aria-label={`Move photo ${i + 1} up in ${s.label}`} onClick={() => run(() => api.post(`/api/admin/gallery/${img.id}/move`, { direction: 'up' }), `Photo moved to position ${i} in ${s.label}.`)}>Move up</button>
                    <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" disabled={i === list.length - 1} aria-label={`Move photo ${i + 1} down in ${s.label}`} onClick={() => run(() => api.post(`/api/admin/gallery/${img.id}/move`, { direction: 'down' }), `Photo moved to position ${i + 2} in ${s.label}.`)}>Move down</button>
                    <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" aria-label={`${img.visible ? 'Hide' : 'Show'} photo: ${img.alt}`} onClick={() => run(() => api.patch(`/api/admin/gallery/${img.id}`, { visible: !img.visible }), img.visible ? 'Photo hidden.' : 'Photo shown.')}>{img.visible ? 'Hide' : 'Show'}</button>
                    <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" aria-label={`Edit photo: ${img.alt}`} onClick={() => setEditing(editing === img.id ? null : img.id)}>Edit</button>
                    <ConfirmDelete what="this photo" onConfirm={() => run(() => api.delete(`/api/admin/gallery/${img.id}`), 'Photo deleted.')} />
                  </span>
                  {editing === img.id && (
                    <EditRow image={img} onCancel={() => setEditing(null)} onSaved={(text) => { setEditing(null); setMessage({ kind: 'success', text }); reload() }} />
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))
      )}
    </>
  )
}
