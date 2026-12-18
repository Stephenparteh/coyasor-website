import { pillarsSection } from '../../data/about'
import SectionHeading from '../ui/SectionHeading'
import './Pillars.css'

export default function Pillars() {
  const { heading, pillars } = pillarsSection
  return (
    <section className="section section-gray" aria-labelledby="pillars-heading">
      <div className="container">
        <SectionHeading heading={heading} id="pillars-heading" />
        <ul className="pillars">
          {pillars.map((pillar, index) => (
            <li key={pillar} className={`pillar pillar-${index + 1}`}>
              <span className="pillar-num" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="pillar-name">{pillar}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}