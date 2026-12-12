import { Link } from 'react-router'
import usePageMeta from '../hooks/usePageMeta'
import { pages } from '../data/pages'
import { donateAppeal, paymentInstructions } from '../data/donate'
import PageHeader from '../components/ui/PageHeader'
import SectionHeading from '../components/ui/SectionHeading'
import MapEmbed from '../components/ui/MapEmbed'

export default function Donate() {
  const page = pages.donate
  usePageMeta(page)
  const { heading, intro, details, contactLabel, mapHeading } = paymentInstructions
  return (
    <>
      <PageHeader title={page.heading} subtitle={page.subtitle} image={page.image} />
      <section className="section" aria-labelledby="appeal-heading">
        <div className="container narrow center">
          <SectionHeading heading={donateAppeal.heading} id="appeal-heading" />
          {donateAppeal.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </section>
      <section className="section section-gray" aria-labelledby="payment-heading">
        <div className="container narrow">
          <div className="card card-body">
            <h2 id="payment-heading">{heading}</h2>
            <p>{intro}</p>
            {/* TODO: fill in the real Mobile Money number and account name in data/donate.js. */}
            <dl className="payment-details">
              {details.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <Link className="btn btn-primary" to="/contact">
              {contactLabel}
            </Link>
          </div>
        </div>
      </section>
      <section className="section" aria-labelledby="map-heading">
        <div className="container">
          <SectionHeading heading={mapHeading} id="map-heading" />
          <MapEmbed />
        </div>
      </section>
    </>
  )
}
