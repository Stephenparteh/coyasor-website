// aria-describedby value for a field: points at its hint and error text when they exist.
export const describedBy = (id, hint, error) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
