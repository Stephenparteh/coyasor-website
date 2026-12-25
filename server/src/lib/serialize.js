import { acceptsApplications, isClosedForApplicants } from './programRules.js'

// What the public website sees. Drafts never reach this function.
export function publicProgram(row, now = new Date()) {
  const closed = isClosedForApplicants(row, now)
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    description: row.description,
    image: row.image_path ? { src: row.image_path, alt: row.image_alt || '' } : null,
    status: closed ? 'closed' : 'open',
    deadline: row.deadline,
    acceptingApplications: acceptsApplications(row, now),
    hasForm: Boolean(row.form_id),
  }
}

// What the admin screens see: every stored field, plus the computed state.
export function adminProgram(row, now = new Date()) {
  return { ...row, closed: isClosedForApplicants(row, now), acceptingApplications: acceptsApplications(row, now) }
}

export function adminMessage(row) {
  return { ...row, is_read: Boolean(row.is_read) }
}
