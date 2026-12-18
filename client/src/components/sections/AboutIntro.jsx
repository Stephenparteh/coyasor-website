import { Link } from 'react-router'
import { aboutIntro } from '../../data/about'
import Icon from '../ui/Icon'
import Photo from '../ui/Photo'
import SectionHeading from '../ui/SectionHeading'
import './AboutIntro.css'

export default function AboutIntro() {
  const { eyebrow, heading, paragraphs, pillarsHeading, pillars, button, image } = aboutIntro
  return (
    <section className="section" aria-labelledby="about-heading">
      <div className="container about-grid">
        <Photo className="about-image" image={image} />
        <div>
          <SectionHeading eyebrow={eyebrow} heading={heading} id="about-heading" align="left" />
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <h3 className="about-pillars-heading">{pillarsHeading}</h3>
          <ul className="about-pillars">
            {pillars.map((pillar) => (
              <li key={pillar}>
                <Icon name="check" size={18} />
                {pillar}
              </li>
            ))}
          </ul>
          <Link className="btn btn-primary" to={button.to}>
            {button.label}
          </Link>
        </div>
      </div>
    </section>
  )
}
