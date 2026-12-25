import { Link } from 'react-router'
import { teamSection } from '../../data/team'
import useTeam from '../../hooks/useTeam'
import Photo from '../ui/Photo'
import SectionHeading from '../ui/SectionHeading'
import TeamCard from '../ui/TeamCard'
import './TeamPreview.css'

export default function TeamPreview() {
  const team = useTeam()
  const { heading, link, previewCount, image } = teamSection
  return (
    <section className="section" aria-labelledby="team-heading">
      <div className="container center">
        <SectionHeading heading={heading} id="team-heading" />
        <Photo className="team-photo" image={image} />
        <div className="grid grid-3">
          {team.slice(0, previewCount).map((member) => (
            <TeamCard key={member.name} member={member} />
          ))}
        </div>
        <Link className="team-more" to={link.to}>
          {link.label} →
        </Link>
      </div>
    </section>
  )
}
