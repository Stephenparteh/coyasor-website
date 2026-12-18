import usePageMeta from '../hooks/usePageMeta'
import { pages } from '../data/pages'
import { showPartners, showTestimonials } from '../data/site'
import Hero from '../components/sections/Hero'
import FocusAreas from '../components/sections/FocusAreas'
import AboutIntro from '../components/sections/AboutIntro'
import CallToAction from '../components/sections/CallToAction'
import VisionMission from '../components/sections/VisionMission'
import Stats from '../components/sections/Stats'
import OpenPrograms from '../components/sections/OpenPrograms'
import Events from '../components/sections/Events'
import TeamPreview from '../components/sections/TeamPreview'
import Testimonials from '../components/sections/Testimonials'
import Partners from '../components/sections/Partners'
import Newsletter from '../components/sections/Newsletter'

export default function Home() {
  usePageMeta(pages.home)
  return (
    <>
      <Hero />
      <FocusAreas />
      <AboutIntro />
      <CallToAction />
      <VisionMission />
      <Stats />
      <OpenPrograms />
      <Events />
      <TeamPreview />
      {showTestimonials && <Testimonials />}
      {showPartners && <Partners />}
      <Newsletter />
    </>
  )
}
