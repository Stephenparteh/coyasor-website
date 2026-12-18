import usePageMeta from '../hooks/usePageMeta'
import { pages } from '../data/pages'
import { contactPage } from '../data/contact'
import PageHeader from '../components/ui/PageHeader'
import ContactDetails from '../components/ui/ContactDetails'
import ContactForm from '../components/ui/ContactForm'
import MapEmbed from '../components/ui/MapEmbed'
import SectionHeading from '../components/ui/SectionHeading'
import './Contact.css'

export default function Contact() {
  const page = pages.contact
  usePageMeta(page)
  return (
    <>
      <PageHeader title={page.heading} subtitle={page.subtitle} image={page.image} />

      <section className="section section-gray" aria-label="Contact">
        <div className="container contact-layout">
          <div className="contact-info">
            <h2>{contactPage.infoHeading}</h2>
            <ContactDetails />
          </div>
          <div className="contact-card">
            <h2>{contactPage.formHeading}</h2>
            <ContactForm />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="map-heading">
        <div className="container">
          <SectionHeading heading={contactPage.mapHeading} id="map-heading" />
          <MapEmbed />
        </div>
      </section>
    </>
  )
}