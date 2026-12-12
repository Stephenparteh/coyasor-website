import usePageMeta from '../hooks/usePageMeta'
import { pages } from '../data/pages'
import PageHeader from '../components/ui/PageHeader'
import AboutIntro from '../components/sections/AboutIntro'
import VisionMission from '../components/sections/VisionMission'

export default function About() {
  const page = pages.about
  usePageMeta(page)
  return (
    <>
      <PageHeader title={page.heading} subtitle={page.subtitle} image={page.image} />
      {/* The intro includes the story, the seven pillars and the link to Overview. */}
      <AboutIntro />
      <VisionMission />
    </>
  )
}
