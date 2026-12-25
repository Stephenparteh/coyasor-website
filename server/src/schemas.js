import { z } from 'zod'

const validDate = (value) => {
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

const blankToNull = (value) => (typeof value === 'string' && value.trim() === '' ? null : value)

const text = (label, max) =>
  z.string({ error: `${label} is required.` }).trim().min(1, `${label} is required.`).max(max, `${label} must be ${max} characters or fewer.`)

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
})

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.').max(200),
  newPassword: z.string().min(12, 'The new password must be at least 12 characters.').max(200),
})

export const contactSchema = z.object({
  name: text('Name', 100),
  email: z.string({ error: 'Email is required.' }).trim().toLowerCase().max(200).email('Enter a valid email address.'),
  subject: text('Subject', 200),
  message: text('Message', 5000),
  website: z.string().max(500).optional(), // honeypot: real visitors leave it empty
})

const programFields = {
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Slug is required.')
    .max(80, 'Slug must be 80 characters or fewer.')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens.'),
  title: text('Title', 150),
  summary: text('Summary', 300),
  description: text('Description', 10000),
  image_path: z.preprocess(
    blankToNull,
    z
      .string()
      .max(300)
      .regex(/^\/(uploads|images)\/[A-Za-z0-9._-]+$/, 'Upload an image or leave this empty.')
      .nullable(),
  ),
  image_alt: z.preprocess(blankToNull, z.string().trim().max(200, 'Alt text must be 200 characters or fewer.').nullable()),
  status: z.enum(['draft', 'open', 'closed'], { error: 'Choose draft, open or closed.' }),
  deadline: z.preprocess(blankToNull, z.string().refine(validDate, 'Enter a real date (YYYY-MM-DD).').nullable()),
  form_id: z.preprocess((v) => { const x = blankToNull(v); return typeof x === 'string' && /^\d{1,9}$/.test(x.trim()) ? Number(x) : x }, z.number({ error: 'Choose a form from the list.' }).int().positive().nullable()),
}

// An image needs alt text.
export const needsAlt = (data) => !data.image_path || Boolean(data.image_alt)
const altMessage = { message: 'Alt text is required when there is an image.', path: ['image_alt'] }

export const programCreateSchema = z
  .object({
    ...programFields,
    image_path: programFields.image_path.optional(),
    image_alt: programFields.image_alt.optional(),
    deadline: programFields.deadline.optional(),
    form_id: programFields.form_id.optional(),
  })
  .strict()
  .refine(needsAlt, altMessage)

// For updates every field is optional; the combined result is checked again with needsAlt.
export const programUpdateSchema = z
  .object({
    slug: programFields.slug.optional(),
    title: programFields.title.optional(),
    summary: programFields.summary.optional(),
    description: programFields.description.optional(),
    image_path: programFields.image_path.optional(),
    image_alt: programFields.image_alt.optional(),
    status: programFields.status.optional(),
    deadline: programFields.deadline.optional(),
    form_id: programFields.form_id.optional(),
  })
  .strict()

export const messagePatchSchema = z.object({ is_read: z.boolean() }).strict()

export const idSchema = z.coerce.number().int().positive()
