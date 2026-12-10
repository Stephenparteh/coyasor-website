import { partners, partnersSection } from '../../data/partners'
import SectionHeading from '../ui/SectionHeading'
import './Partners.css'

export default function Partners() {
  return (
    <section className="section" aria-labelledby="partners-heading">
      <div className="container">
        <SectionHeading {...partnersSection} id="partners-heading" />
        <ul className="partners">
          {partners.map((partner) => (
            <li key={partner.name}>
              {partner.logo ? (
                <img src={partner.logo} alt={partner.name} loading="lazy" />
              ) : (
                <span>{partner.name}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
