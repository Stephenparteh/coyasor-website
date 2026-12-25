import { api } from './api'
import { paymentInstructions } from '../data/donate'
import { site } from '../data/site'
import { stats as staticStats } from '../data/stats'

// What the admin can edit lives in the database. Each value is merged over the built-in default
// field by field: an empty or missing value keeps the default, so an empty database changes nothing.
const filled = (v) => typeof v === 'string' && v.trim() !== ''

export const SOCIAL_LABELS = { facebook: 'Facebook', x: 'X', instagram: 'Instagram', linkedin: 'LinkedIn', youtube: 'YouTube' }

export function mergeSite(settings = {}) {
  const phones = (settings.phones ?? []).filter(filled)
  return {
    ...site,
    phones: phones.length ? phones : site.phones,
    email: filled(settings.email) ? settings.email : site.email,
    address: filled(settings.address) ? settings.address : site.address,
    socials: Object.entries(settings.socials ?? {})
      .filter(([key, url]) => SOCIAL_LABELS[key] && filled(url))
      .map(([key, url]) => ({ label: SOCIAL_LABELS[key], url })),
  }
}

export function mergePayments(settings = {}) {
  const d = settings.donation ?? {}
  const merged = mergeSite(settings)
  const pick = (value, fallback) => (filled(value) ? value : fallback)
  const byLabel = {
    'Mobile Money number': pick(d.mobileMoneyNumber, merged.phones[0]),
    'Mobile Money name': pick(d.mobileMoneyName, site.name),
    'Bank name': pick(d.bankName, null),
    'Account name': pick(d.accountName, null),
    'Account number': pick(d.accountNumber, null),
    'PayPal email or link': pick(d.paypal, null),
  }
  return {
    ...paymentInstructions,
    methods: paymentInstructions.methods.map((method) => ({
      ...method,
      details: method.details.map((detail) => ({ ...detail, value: byLabel[detail.label] ?? detail.value })),
    })),
  }
}

export function mergeStats(settings = {}) {
  const edited = settings.stats ?? []
  return staticStats.map((stat, i) => ({
    ...stat,
    value: Number.isFinite(edited[i]?.value) ? edited[i].value : stat.value,
    label: filled(edited[i]?.label) ? edited[i].label : stat.label,
  }))
}

// One shared request for the whole page (navbar, footer and page content all ask).
let shared = null
export function loadSettings() {
  if (shared && Date.now() - shared.at < 60000) return shared.promise
  const promise = api.get('/api/site-settings').then((data) => data.settings ?? {}).catch(() => ({})) // unreachable API: defaults
  shared = { at: Date.now(), promise }
  return promise
}
