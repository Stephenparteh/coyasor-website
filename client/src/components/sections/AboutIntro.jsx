import { Link } from 'react-router'
import { aboutIntro } from '../../data/about'
import Photo from '../ui/Photo'
import SectionHeading from '../ui/SectionHeading'
import './AboutIntro.css'

// Home shows the short intro. The About page passes `full` to show the two full paragraphs instead.
export default function AboutIntro({ full = false }) {
  const { heading, intro, paragraphs, button, image } = aboutIntro
  return (
    <section className="section" aria-labelledby="about-heading">
      <div className="container about-center">
        <SectionHeading heading={heading} id="about-heading" />
        {full ? (
          <div className="about-intro">
            {paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        ) : (
          <p className="about-intro">{intro}</p>
        )}
        <Photo className="about-image" image={image} />
        <Link className="btn btn-primary" to={button.to}>
          {button.label}
        </Link>
      </div>
    </section>
  )
}
