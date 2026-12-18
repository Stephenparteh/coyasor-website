import Photo from '../ui/Photo'
import SectionHeading from '../ui/SectionHeading'
import './ThemeIntro.css'

export default function ThemeIntro({ intro, id }) {
  const { heading, paragraphs = [], image, caption } = intro
  return (
    <section className="section" aria-labelledby={id}>
      <div className="container theme-intro-grid">
        {image && (
          <figure className="theme-intro-figure">
            <div className="theme-intro-photo">
              <Photo image={image} />
            </div>
            {caption && <figcaption>{caption}</figcaption>}
          </figure>
        )}
        <div className="theme-intro-text">
          <SectionHeading heading={heading} id={id} align="left" />
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </div>
    </section>
  )
}