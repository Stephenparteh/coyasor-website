import { pillarsSection } from '../../data/about'
import Icon from '../ui/Icon'
import SectionHeading from '../ui/SectionHeading'
import './Pillars.css'

export default function Pillars() {
  const { heading, pillars } = pillarsSection
  return (
    <section className="section pillars-section" aria-labelledby="pillars-heading">
      <div className="container center">
        <SectionHeading heading={heading} id="pillars-heading" />
        <ul className="pillars">
          {pillars.map((pillar) => (
            <li key={pillar}>
              <Icon name="check" size={16} />
              {pillar}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
