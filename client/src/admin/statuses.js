export const STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'rejected', label: 'Rejected' },
]
export const statusLabel = (value) => STATUSES.find((s) => s.value === value)?.label ?? value
export const statusTone = { new: 'new', reviewed: 'info', shortlisted: 'good', rejected: 'bad' }
