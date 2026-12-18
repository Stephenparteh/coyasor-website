import { Link } from 'react-router'
import { aboutIntro } from '../../data/about'
import Photo from '../ui/Photo'
import SectionHeading from '../ui/SectionHeading'
import './AboutIntro.css'

// Home shows the short centered intro. The About page passes `full`:
// wide photo first, then the heading and the two full paragraphs in two columns.
export default function AboutIntro({ full = false }) {
  const { heading, intro, paragraphs, button, image } = aboutIntro

  if (full) {
    return (
      <section className="section" aria-labelledby="about-heading">
        <div className="container">
          <Photo className="about-image about-image-wide" image={image} />
          <SectionHeading heading={heading} id="about-heading" align="left" />
          <div className="about-columns">
            {paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section" aria-labelledby="about-heading">
      <div className="container about-center">
        <SectionHeading heading={heading} id="about-heading" />
        <p className="about-intro">{intro}</p>
        <Photo className="about-image" image={image} />
        <Link className="btn btn-primary" to={button.to}>
          {button.label}
        </Link>
      </div>
    </section>
  )
}