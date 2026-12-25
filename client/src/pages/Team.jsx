import usePageMeta from '../hooks/usePageMeta'
import { pages } from '../data/pages'
import useTeam from '../hooks/useTeam'
import PageHeader from '../components/ui/PageHeader'
import TeamCard from '../components/ui/TeamCard'

export default function Team() {
  const team = useTeam()
  const page = pages.team
  usePageMeta(page)
  return (
    <>
      <PageHeader title={page.heading} subtitle={page.subtitle} image={page.image} />
      <section className="section" aria-label="Team members">
        <div className="container grid grid-3">
          {team.map((member) => (
            <TeamCard key={member.name} member={member} />
          ))}
        </div>
      </section>
    </>
  )
}
