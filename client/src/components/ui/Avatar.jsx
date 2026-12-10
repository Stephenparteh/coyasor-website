import './Avatar.css'

const initials = (name) => {
  const parts = name.replace(/^(Miss|Mr|Mrs|Ms|Dr)\.?\s+/, '').split(' ')
  return parts[0][0] + parts.at(-1)[0]
}

export default function Avatar({ name, photo, size = '9rem' }) {
  const style = { width: size, height: size }
  return photo ? (
    <img className="avatar" style={style} src={photo} alt={name} loading="lazy" />
  ) : (
    <span className="avatar avatar-initials" style={style} aria-hidden="true">
      {initials(name)}
    </span>
  )
}
