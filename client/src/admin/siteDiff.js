// Decides what the Site details form saves. Only values that differ from the website's built-in default are stored;
// a value equal to the default (or cleared) is sent as null, which deletes any stored value so the default shows again.
// Pure functions, no imports, so the server tests can run them too.
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// Keeps only the entries of an object that differ from the default (an empty string is the default for socials and donation).
const changedEntries = (values, defaults) => {
  const out = Object.fromEntries(Object.entries(values).filter(([k, v]) => (v ?? '').trim() !== (defaults[k] ?? '')))
  return Object.keys(out).length ? out : null
}

export function settingsPayload(values, defaults) {
  const phones = values.phones.map((p) => p.trim()).filter(Boolean)
  const text = (key) => {
    const v = values[key].trim()
    return v === '' || v === defaults[key] ? null : v
  }
  return {
    phones: phones.length === 0 || same(phones, defaults.phones) ? null : phones,
    email: text('email'),
    address: text('address'),
    socials: changedEntries(values.socials, defaults.socials),
    donation: changedEntries(values.donation, defaults.donation),
    stats: same(values.stats, defaults.stats) ? null : values.stats,
  }
}
