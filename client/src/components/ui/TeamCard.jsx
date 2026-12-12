import Avatar from './Avatar'
import Icon from './Icon'
import './TeamCard.css'

// Social icons render only for networks that have a real URL in the data.
export default function TeamCard({ member }) {
  const socials = Object.entries(member.socials).filter(([, url]) => url)
  return (
    <article className="card card-body team-card">
      <Avatar name={member.name} photo={member.photo} />
      <h3>{member.name}</h3>
      <p>{member.role}</p>
      {socials.length > 0 && (
        <ul className="team-socials">
          {socials.map(([network, url]) => (
            <li key={network}>
              <a href={url} target="_blank" rel="noreferrer" aria-label={`${member.name} on ${network}`}>
                <Icon name={network} size={18} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
