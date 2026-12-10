import { Link } from 'react-router'
import { focusAreas, focusSection } from '../../data/focusAreas'
import SectionHeading from '../ui/SectionHeading'
import './FocusAreas.css'

export default function FocusAreas() {
  return (
    <section className="section section-gray" aria-labelledby="focus-heading">
      <div className="container">
        <SectionHeading {...focusSection} id="focus-heading" />
        <ul className="focus-grid">
          {focusAreas.map((area) => (
            <li key={area.to}>
              <Link to={area.to} className="focus-card">
                {/* Decorative: the title names the link. */}
                <img src={area.image.src} alt="" loading="lazy" />
                <h3>{area.title}</h3>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
