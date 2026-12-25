// The one place that decides whether a program is closed. Session 2 (applications) reuses this.
export const TIME_ZONE = 'Africa/Monrovia'

// Today's date in Liberia as YYYY-MM-DD. (Monrovia is UTC+0 all year, and Intl handles it either way.)
export function todayInMonrovia(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

// The deadline day is still open until the end of that day (Monrovia time).
export function isDeadlinePassed(deadline, now = new Date()) {
  return Boolean(deadline) && todayInMonrovia(now) > deadline
}

// Closed for applicants: status is 'closed', or the deadline day has passed.
export function isClosedForApplicants(program, now = new Date()) {
  return program.status === 'closed' || isDeadlinePassed(program.deadline, now)
}

// Applications can be sent only to a published, open program that is not past its deadline.
export function acceptsApplications(program, now = new Date()) {
  return program.status === 'open' && !isClosedForApplicants(program, now)
}
