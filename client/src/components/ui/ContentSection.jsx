import SectionHeading from './SectionHeading'
import './ContentSection.css'

// Text beside an image. `reverse` swaps the sides on wide screens and uses the gray background.
export default function ContentSection({ id, heading, paragraphs, image, reverse = false }) {
  return (
    <section
      className={`section content-section ${reverse ? 'section-gray content-reverse' : ''}`}
      aria-labelledby={`${id}-heading`}
    >
      <div className="container content-grid">
        <img className="content-image" src={image.src} alt={image.alt} loading="lazy" />
        <div>
          <SectionHeading heading={heading} id={`${id}-heading`} align="left" />
          {paragraphs.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>
      </div>
    </section>
  )
}
