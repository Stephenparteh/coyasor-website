import { initials } from '../../utils/initials'
import './Avatar.css'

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
