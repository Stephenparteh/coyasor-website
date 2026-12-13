import { photos } from './images'

export const programsSection = {
  eyebrow: 'Get Involved',
  heading: 'Open Programs',
  applyLabel: 'Apply',
  closedLabel: 'Closed',
  deadlineLabel: 'Deadline',
  statusLabels: { open: 'Open', closed: 'Closed' },
}

const description = [
  'Placeholder description. Explain what the program is, who can apply and what participants will gain.', // TODO
  'Placeholder text about the schedule, location and requirements.', // TODO
]

// TODO: placeholders only. The form builder / CMS will supply real programs later.
// status: 'open' | 'closed'
export const programs = [
  { status: 'open', image: photos.team },
  { status: 'open', image: photos.summit },
  { status: 'open', image: photos.training },
  { status: 'closed', image: photos.summit },
].map((program, i) => ({
  id: `program-${i + 1}`,
  slug: `program-${i + 1}`,
  title: `Program ${i + 1} (placeholder)`, // TODO
  summary: 'A short description of this program and who can apply.', // TODO
  description,
  deadline: 'To be announced', // TODO
  ...program,
}))

// "Applications open" line for the Home hero. Returns null when no program is open.
// The form builder / CMS can pass its own list.
export const getApplicationNotice = (list = programs) => {
  const open = list.find((program) => program.status === 'open')
  if (!open) return null
  return {
    text: `Applications open: ${open.title}, closes ${open.deadline}`,
    to: `/programs/${open.slug}`,
  }
}
