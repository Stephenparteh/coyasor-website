export const initials = (name) => {
  const parts = name.replace(/^(Miss|Mr|Mrs|Ms|Dr)\.?\s+/, '').split(' ')
  return parts[0][0] + parts.at(-1)[0]
}
