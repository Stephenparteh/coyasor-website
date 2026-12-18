import usePageMeta from '../hooks/usePageMeta'
import { pages } from '../data/pages'
import PageHeader from '../components/ui/PageHeader'
import AboutIntro from '../components/sections/AboutIntro'
import Pillars from '../components/sections/Pillars'
import VisionMission from '../components/sections/VisionMission'

export default function About() {
  const page = pages.about
  usePageMeta(page)
  return (
    <>
      <PageHeader title={page.heading} subtitle={page.subtitle} image={page.image} />
      <AboutIntro full />
      <Pillars />
      <VisionMission />
    </>
  )
}
