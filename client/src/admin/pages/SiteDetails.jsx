import { useState } from 'react'
import { api, ApiError } from '../../lib/api'
import { site } from '../../data/site'
import { stats as defaultStats } from '../../data/stats'
import { settingsPayload } from '../siteDiff'
import { SOCIAL_LABELS } from '../../lib/siteSettings'
import useLoad from '../useLoad'
import { Field, LoadError, Loading, Notice, PageHead } from '../ui'

const SOCIAL_KEYS = Object.keys(SOCIAL_LABELS)
const DONATION = [
  ['mobileMoneyNumber', 'Mobile Money number', 'If empty, the first phone number above is shown.'],
  ['mobileMoneyName', 'Mobile Money name', 'If empty, “COYASOR” is shown.'],
  ['bankName', 'Bank name'],
  ['accountName', 'Account name'],
  ['accountNumber', 'Account number'],
  ['paypal', 'PayPal email or link'],
]

const DEFAULTS = {
  phones: site.phones,
  email: site.email,
  address: site.address,
  socials: Object.fromEntries(SOCIAL_KEYS.map((k) => [k, ''])),
  donation: Object.fromEntries(DONATION.map(([k]) => [k, ''])),
  stats: defaultStats.map((s) => ({ value: s.value, label: s.label })),
}

// Starts from what the website uses now: the saved value, or the built-in one when nothing is saved.
function initial(settings) {
  const donation = settings.donation ?? {}
  return {
    phones: settings.phones?.length ? settings.phones : [...site.phones],
    email: settings.email || site.email,
    address: settings.address || site.address,
    socials: Object.fromEntries(SOCIAL_KEYS.map((k) => [k, settings.socials?.[k] ?? ''])),
    donation: Object.fromEntries(DONATION.map(([k]) => [k, donation[k] ?? ''])),
    stats: defaultStats.map((s, i) => ({ value: String(settings.stats?.[i]?.value ?? s.value), label: settings.stats?.[i]?.label || s.label })),
  }
}

function Form({ settings }) {
  const [v, setV] = useState(() => initial(settings))
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState({ kind: 'success', text: '' })
  const [busy, setBusy] = useState(false)

  const clear = (key) => setErrors((e) => ({ ...e, [key]: undefined }))
  const setPhone = (i, value) => { setV((s) => ({ ...s, phones: s.phones.map((p, k) => (k === i ? value : p)) })); clear(`phones.${i}`); clear('phones') }
  const setIn = (group, key, value) => { setV((s) => ({ ...s, [group]: { ...s[group], [key]: value } })); clear(`${group}.${key}`) }
  const setStat = (i, patch) => { setV((s) => ({ ...s, stats: s.stats.map((x, k) => (k === i ? { ...x, ...patch } : x)) })); clear(`stats.${i}.value`); clear(`stats.${i}.label`) }

  const save = async (e) => {
    e.preventDefault()
    setMessage({ kind: 'success', text: '' })
    const stats = v.stats.map((s) => ({ value: s.value.trim() === '' ? NaN : Number(s.value), label: s.label }))
    const found = {}
    stats.forEach((s, i) => { if (!Number.isInteger(s.value) || s.value < 0) found[`stats.${i}.value`] = 'Enter a whole number, zero or more.' })
    if (Object.keys(found).length) {
      setErrors(found)
      setMessage({ kind: 'error', text: 'Please check the highlighted fields.' })
      document.getElementById(`stat-${Object.keys(found)[0].split('.')[1]}-value`)?.focus()
      return
    }
    setBusy(true)
    try {
      // Only what differs from the built-in values is stored; the rest is removed so the default shows.
      await api.put('/api/admin/site-settings', settingsPayload({ ...v, stats }, DEFAULTS))
      setErrors({})
      setMessage({ kind: 'success', text: 'Saved. The website now shows these details.' })
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setErrors(err.fields)
        const first = Object.keys(err.fields)[0]
        requestAnimationFrame(() => document.querySelector(`[data-key="${first}"]`)?.focus())
      }
      setMessage({ kind: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  const input = (id, key, label, value, onChange, { hint, type = 'text', max = 300 } = {}) => (
    <Field id={id} label={label} hint={hint} error={errors[key]}>
      <input id={id} data-key={key} type={type} maxLength={max} value={value} onChange={onChange} aria-invalid={Boolean(errors[key])} aria-describedby={[hint && `${id}-hint`, errors[key] && `${id}-error`].filter(Boolean).join(' ') || undefined} />
    </Field>
  )

  return (
    <form className="adm-form adm-form--wide" onSubmit={save} noValidate>
      <p className="adm-hint" style={{ marginTop: '-1rem', marginBottom: '1.25rem' }}>
        These details appear in the top bar, footer, Contact page, Donate page and the Home page numbers. Only values you change are stored. Clear a field and save to go back to the website's built-in value.
      </p>
      <Notice kind={message.kind}>{message.text}</Notice>

      <fieldset className="adm-panel adm-fieldset">
        <legend className="adm-legend">Contact details</legend>
        {v.phones.map((phone, i) => (
          <div key={i} className="adm-actions" style={{ alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <div style={{ flex: '1 1 14rem' }}>
              {input(`phone-${i}`, `phones.${i}`, `Phone number ${i + 1}`, phone, (e) => setPhone(i, e.target.value), { max: 40 })}
            </div>
            {v.phones.length > 1 && (
              <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" style={{ marginTop: '1.75rem' }} onClick={() => setV((s) => ({ ...s, phones: s.phones.filter((_, k) => k !== i) }))} aria-label={`Remove phone number ${i + 1}`}>Remove</button>
            )}
          </div>
        ))}
        {errors.phones && <p className="adm-error-text" role="alert">{errors.phones}</p>}
        {v.phones.length < 5 && (
          <button type="button" className="adm-btn adm-btn--secondary adm-btn--sm" onClick={() => setV((s) => ({ ...s, phones: [...s.phones, ''] }))} style={{ marginBottom: '1rem' }}>Add a phone number</button>
        )}
        {input('site-email', 'email', 'Email address', v.email, (e) => { setV((s) => ({ ...s, email: e.target.value })); clear('email') }, { type: 'email', max: 200 })}
        <Field id="site-address" label="Address" error={errors.address}>
          <textarea id="site-address" data-key="address" rows={3} maxLength={300} value={v.address} onChange={(e) => { setV((s) => ({ ...s, address: e.target.value })); clear('address') }} aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? 'site-address-error' : undefined} />
        </Field>
      </fieldset>

      <fieldset className="adm-panel adm-fieldset">
        <legend className="adm-legend">Social links</legend>
        <p className="adm-hint" style={{ marginTop: 0 }}>A full address starting with https://. Leave empty to hide that link.</p>
        {SOCIAL_KEYS.map((k) => input(`social-${k}`, `socials.${k}`, SOCIAL_LABELS[k], v.socials[k], (e) => setIn('socials', k, e.target.value), { type: 'url' }))}
      </fieldset>

      <fieldset className="adm-panel adm-fieldset">
        <legend className="adm-legend">Donation details</legend>
        <p className="adm-hint" style={{ marginTop: 0 }}>A method with no details shows “To be announced” on the Donate page.</p>
        {DONATION.map(([k, label, hint]) => input(`donation-${k}`, `donation.${k}`, label, v.donation[k], (e) => setIn('donation', k, e.target.value), { hint, max: k === 'paypal' ? 300 : 120 }))}
      </fieldset>

      <fieldset className="adm-panel adm-fieldset">
        <legend className="adm-legend">Home page numbers</legend>
        {v.stats.map((s, i) => (
          <div key={i} className="adm-two">
            <Field id={`stat-${i}-value`} label={`Number ${i + 1}`} error={errors[`stats.${i}.value`]}>
              <input id={`stat-${i}-value`} data-key={`stats.${i}.value`} type="number" min="0" step="1" value={s.value} onChange={(e) => setStat(i, { value: e.target.value })} aria-invalid={Boolean(errors[`stats.${i}.value`])} aria-describedby={errors[`stats.${i}.value`] ? `stat-${i}-value-error` : undefined} />
            </Field>
            {input(`stat-${i}-label`, `stats.${i}.label`, `Label ${i + 1}`, s.label, (e) => setStat(i, { label: e.target.value }), { max: 60 })}
          </div>
        ))}
      </fieldset>

      <div className="adm-form-actions">
        <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>{busy ? 'Saving…' : 'Save site details'}</button>
      </div>
    </form>
  )
}

export default function SiteDetails() {
  const { data, error, loading } = useLoad('/api/admin/site-settings')
  if (error) return <LoadError error={error} />
  return (
    <>
      <PageHead title="Site details" />
      {loading || !data ? <Loading /> : <Form settings={data.settings} />}
    </>
  )
}
