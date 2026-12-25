import { photos } from './images'

export const programsSection = {
  heading: 'Open Programs',
  applyLabel: 'Apply',
  closedLabel: 'Closed',
  deadlineLabel: 'Deadline',
  statusLabels: { open: 'Open', closed: 'Closed' },
}

// Shown when a program has no deadline date.
export const noDeadlineText = 'To be announced'

const description = [
  'This is a sample program that shows how a program page will look. Real programs will be added through the admin dashboard.',
]

// TODO: sample entries only. The form builder / CMS will supply real programs later.
// status: 'open' | 'closed'
// deadline: a real date such as '2027-01-30', otherwise any text such as 'To be announced'.
// sample: true marks an example entry; it is left out of the "Applications open" notice on Home.
// image: optional { src, alt, position, width, height }. A program without one gets defaultProgramImage.
// TODO: replace every placeholder photo below with the real program photo from the client.
export const defaultProgramImage = photos.membersLawn // TODO: replace with the real program photo from the client

export const programs = [
  { status: 'open', image: { ...photos.organizersFour } }, // TODO: replace with the real program photo from the client
  { status: 'open', image: { ...photos.organizersTrio, position: '50% 12%' } }, // TODO: replace with the real program photo from the client
  { status: 'open', image: { ...photos.electionTraining } }, // TODO: replace with the real program photo from the client
  { status: 'closed' }, // uses defaultProgramImage
].map(
  (program, i) => ({
    id: `program-${i + 1}`,
    slug: `program-${i + 1}`,
    title: `Sample program ${i + 1}`,
    summary: 'An example entry showing how a program is listed on the site.',
    description,
    deadline: 'To be announced', // TODO
    sample: true,
    ...program,
  }),
)

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
]

// Accepts "2027-01-30", "30 January 2027" or "January 30, 2027". Returns null for anything else.
export const parseDeadline = (deadline = '') => {
  const text = deadline.trim()
  let day, month, year, match
  if ((match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/))) {
    ;[year, month, day] = [+match[1], +match[2] - 1, +match[3]]
  } else if ((match = text.match(/^(\d{1,2}) ([a-z]+),? (\d{4})$/i))) {
    ;[day, month, year] = [+match[1], MONTHS.indexOf(match[2].toLowerCase()), +match[3]]
  } else if ((match = text.match(/^([a-z]+) (\d{1,2}),? (\d{4})$/i))) {
    ;[month, day, year] = [MONTHS.indexOf(match[1].toLowerCase()), +match[2], +match[3]]
  } else {
    return null
  }
  const date = new Date(Date.UTC(year, month, day))
  // Rejects impossible dates such as 31 February, which Date would roll over.
  return date.getUTCMonth() === month && date.getUTCDate() === day ? date : null
}

// Real dates are shown as "30 January 2027"; other text is shown as written.
export const formatDeadline = (deadline) => {
  const date = parseDeadline(deadline)
  return date
    ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    : deadline
}

// "Applications open" line for the Home hero. Returns null when no program is open.
// The form builder / CMS can pass its own list.
export const getApplicationNotice = (list = programs) => {
  const open = list.find((program) => program.status === 'open' && !program.sample)
  if (!open) return null
  return {
    prefix: 'Applications open: ',
    title: open.title,
    suffix: parseDeadline(open.deadline) ? `, closes ${formatDeadline(open.deadline)}` : '',
    to: `/programs/${open.slug}`,
  }
}
