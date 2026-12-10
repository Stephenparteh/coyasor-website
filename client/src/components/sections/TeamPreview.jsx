import { Link } from 'react-router'
import { team, teamSection } from '../../data/team'
import Avatar from '../ui/Avatar'
import Icon from '../ui/Icon'
import SectionHeading from '../ui/SectionHeading'
import './TeamPreview.css'

export default function TeamPreview() {
  const { eyebrow, heading, link } = teamSection
  return (
    <section className="section" aria-labelledby="team-heading">
      <div className="container center">
        <SectionHeading eyebrow={eyebrow} heading={heading} id="team-heading" />
        <div className="grid grid-3">
          {team.map((member) => {
            const socials = Object.entries(member.socials).filter(([, url]) => url)
            return (
              <article key={member.name} className="card card-body team-card">
                <Avatar name={member.name} photo={member.photo} />
                <h3>{member.name}</h3>
                <p>{member.role}</p>
                {socials.length > 0 && (
                  <ul className="team-socials">
                    {socials.map(([network, url]) => (
                      <li key={network}>
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${member.name} on ${network}`}
                        >
                          <Icon name={network} size={18} />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            )
          })}
        </div>
        <Link className="team-more" to={link.to}>
          {link.label} →
        </Link>
      </div>
    </section>
  )
}
