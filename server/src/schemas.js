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

// ---- team, gallery, site details ----
const blank = (v) => (typeof v === 'string' && v.trim() === '' ? null : v)

const httpUrl = (label) =>
  z.preprocess(
    blank,
    z
      .string()
      .trim()
      .max(300, `${label} must be 300 characters or fewer.`)
      .refine((value) => {
        try {
          const url = new URL(value)
          return url.protocol === 'http:' || url.protocol === 'https:'
        } catch {
          return false
        }
      }, `${label} must be a full web address starting with http:// or https://`)
      .nullable(),
  )

const photoPath = z.preprocess(
  blank,
  z.string().max(300).regex(/^\/(uploads|images)\/[A-Za-z0-9._-]+$/, 'Upload a photo or leave this empty.').nullable(),
)

export const TEAM_FOCUS = ['top', 'center']
const teamFields = {
  name: text('Name', 120),
  role: text('Role', 200),
  photo: photoPath,
  photo_focus: z.enum(TEAM_FOCUS, { error: 'Choose top or center.' }),
  visible: z.boolean({ error: 'Choose shown or hidden.' }),
  facebook_url: httpUrl('Facebook link'),
  x_url: httpUrl('X link'),
  linkedin_url: httpUrl('LinkedIn link'),
}
export const teamCreateSchema = z
  .object({ ...teamFields, photo: teamFields.photo.optional(), photo_focus: teamFields.photo_focus.optional(), visible: teamFields.visible.optional(), facebook_url: teamFields.facebook_url.optional(), x_url: teamFields.x_url.optional(), linkedin_url: teamFields.linkedin_url.optional() })
  .strict()
export const teamUpdateSchema = z
  .object(Object.fromEntries(Object.entries(teamFields).map(([k, v]) => [k, v.optional()])))
  .strict()

export const GALLERY_SECTIONS = ['diplomacy', 'democracy', 'climate', 'empowerment', 'general']
const galleryFields = {
  image: z.string({ error: 'Upload a photo.' }).regex(/^\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp)$/, 'Upload a photo.'),
  alt: text('Alt text', 200),
  caption: z.preprocess(blank, z.string().trim().max(300, 'Caption must be 300 characters or fewer.').nullable()),
  section: z.enum(GALLERY_SECTIONS, { error: 'Choose a section.' }),
  visible: z.boolean({ error: 'Choose shown or hidden.' }),
}
export const galleryCreateSchema = z
  .object({ ...galleryFields, caption: galleryFields.caption.optional(), visible: galleryFields.visible.optional() })
  .strict()
export const galleryUpdateSchema = z
  .object({ alt: galleryFields.alt.optional(), caption: galleryFields.caption.optional(), section: galleryFields.section.optional(), visible: galleryFields.visible.optional() })
  .strict()

export const moveSchema = z.object({ direction: z.enum(['up', 'down']) }).strict()

// Site details: a fixed list of keys. Anything else is refused.
const shortText = (label, max) => z.string({ error: `${label} must be text.` }).trim().max(max, `${label} must be ${max} characters or fewer.`)
const emptyOrUrl = (label) =>
  z.string().trim().max(300).refine((v) => {
    if (v === '') return true
    try {
      const url = new URL(v)
      return url.protocol === 'http:' || url.protocol === 'https:'
    } catch {
      return false
    }
  }, `${label} must be a full web address starting with http:// or https://`)

export const settingsSchemas = {
  phones: z.array(shortText('Phone number', 40).min(1, 'Remove empty phone numbers.')).max(5, 'Up to 5 phone numbers.'),
  email: z.string().trim().max(200).refine((v) => v === '' || z.string().email().safeParse(v).success, 'Enter a valid email address.'),
  address: shortText('Address', 300),
  // socials and donation hold only the entries that differ from the built-in value, so every entry is optional
  socials: z
    .object({
      facebook: emptyOrUrl('Facebook link'),
      x: emptyOrUrl('X link'),
      instagram: emptyOrUrl('Instagram link'),
      linkedin: emptyOrUrl('LinkedIn link'),
      youtube: emptyOrUrl('YouTube link'),
    })
    .partial()
    .strict(),
  donation: z
    .object({
      mobileMoneyNumber: shortText('Mobile Money number', 60),
      mobileMoneyName: shortText('Mobile Money name', 120),
      bankName: shortText('Bank name', 120),
      accountName: shortText('Account name', 120),
      accountNumber: shortText('Account number', 60),
      paypal: shortText('PayPal email or link', 300).refine(
        (v) => v === '' || z.string().email().safeParse(v).success || /^https?:\/\/\S+$/.test(v),
        'Enter a PayPal email address or a full web address.',
      ),
    })
    .partial()
    .strict(),
  stats: z
    .array(
      z.object({
        value: z.number({ error: 'Enter a number.' }).int('Enter a whole number.').min(0, 'Enter zero or more.').max(100000000, 'That number is too large.'),
        label: shortText('Label', 60).min(1, 'Enter a label.'),
      }).strict(),
    )
    .max(6, 'Up to 6 numbers.'),
}
export const settingsUpdateSchema = z
  .object(Object.fromEntries(Object.entries(settingsSchemas).map(([k, v]) => [k, v.nullable().optional()])))
  .strict()
