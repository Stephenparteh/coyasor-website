import { z } from 'zod'

export const FIELD_TYPES = ['text', 'textarea', 'email', 'phone', 'number', 'date', 'dropdown', 'radio', 'checkboxes', 'yesno']
export const CHOICE_TYPES = new Set(['dropdown', 'radio', 'checkboxes'])
export const APPLICATION_STATUSES = ['new', 'reviewed', 'shortlisted', 'rejected']

const blankToNull = (v) => (typeof v === 'string' && v.trim() === '' ? null : v)

// ---- what the admin may save ----
const fieldSchema = z
  .object({
    id: z.number().int().positive().optional(),
    type: z.enum(FIELD_TYPES, { error: 'Choose a field type.' }),
    label: z.string({ error: 'Every field needs a label.' }).trim().min(1, 'Every field needs a label.').max(200, 'Label must be 200 characters or fewer.'),
    help_text: z.preprocess(blankToNull, z.string().trim().max(300, 'Help text must be 300 characters or fewer.').nullable().optional()),
    placeholder: z.preprocess(blankToNull, z.string().trim().max(200, 'Placeholder must be 200 characters or fewer.').nullable().optional()),
    required: z.boolean().default(false),
    options: z.array(z.string().trim().min(1, 'Options cannot be empty.').max(100, 'An option must be 100 characters or fewer.')).max(30, 'Use 30 options or fewer.').default([]),
  })
  .strict()
  .superRefine((field, ctx) => {
    if (!CHOICE_TYPES.has(field.type)) return
    if (field.options.length < 2) ctx.addIssue({ code: 'custom', path: ['options'], message: 'Add at least two options.' })
    else if (new Set(field.options.map((o) => o.toLowerCase())).size !== field.options.length) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Each option must be different.' })
    }
  })

export const formSchema = z
  .object({
    name: z.string({ error: 'The form needs a name.' }).trim().min(1, 'The form needs a name.').max(120, 'Name must be 120 characters or fewer.'),
    fields: z.array(fieldSchema).max(50, 'A form can have 50 fields at most.'),
  })
  .strict()

// Row from the database -> plain object with options parsed.
export const fieldFromRow = (row) => ({
  id: row.id,
  position: row.position,
  type: row.type,
  label: row.label,
  help_text: row.help_text ?? null,
  placeholder: row.placeholder ?? null,
  required: Boolean(row.required),
  options: row.options ? JSON.parse(row.options) : [],
})

// What an applicant is allowed to see of a field.
export const publicField = ({ id, type, label, help_text, placeholder, required, options }) => ({ id, type, label, help_text, placeholder, required, options })

// ---- checking an application against the stored fields (the server is authoritative) ----
const MAX_TEXT = 500
const MAX_TEXTAREA = 5000
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const isRealDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

const asText = (value) => (typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : '')

// Returns { answers, errors }. `answers` is keyed by field id (as text) and holds clean values only.
export function validateAnswers(fields, input) {
  const given = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const answers = {}
  const errors = {}

  for (const field of fields) {
    const key = String(field.id)
    const raw = given[key]
    const fail = (message) => { errors[key] = message }
    const required = () => fail('This question is required.')

    if (field.type === 'checkboxes') {
      const list = Array.isArray(raw) ? raw : raw === undefined || raw === null || raw === '' ? [] : null
      if (list === null || list.some((v) => typeof v !== 'string')) { fail('Choose from the options shown.'); continue }
      if (list.length === 0) { if (field.required) required(); continue }
      if (new Set(list).size !== list.length || list.some((v) => !field.options.includes(v))) { fail('Choose from the options shown.'); continue }
      answers[key] = list
      continue
    }

    if (raw !== undefined && raw !== null && typeof raw !== 'string' && typeof raw !== 'number') { fail('Please enter a valid answer.'); continue }
    const value = asText(raw)
    if (value === '') { if (field.required) required(); continue }

    switch (field.type) {
      case 'text':
        if (value.length > MAX_TEXT) { fail(`Please use ${MAX_TEXT} characters or fewer.`); continue }
        break
      case 'textarea':
        if (value.length > MAX_TEXTAREA) { fail(`Please use ${MAX_TEXTAREA} characters or fewer.`); continue }
        break
      case 'email':
        if (value.length > 200 || !EMAIL.test(value)) { fail('Enter a valid email address.'); continue }
        break
      case 'phone':
        if (!/^[+()\d\s.-]{6,30}$/.test(value) || value.replace(/\D/g, '').length < 6) { fail('Enter a valid phone number.'); continue }
        break
      case 'number':
        if (value.length > 20 || !Number.isFinite(Number(value))) { fail('Enter a number.'); continue }
        break
      case 'date':
        if (!isRealDate(value)) { fail('Enter a real date.'); continue }
        break
      case 'dropdown':
      case 'radio':
        if (!field.options.includes(value)) { fail('Choose one of the options shown.'); continue }
        break
      case 'yesno':
        if (value !== 'yes' && value !== 'no') { fail('Choose yes or no.'); continue }
        break
      default:
        fail('This question cannot be answered.')
        continue
    }
    answers[key] = value
  }
  return { answers, errors }
}
