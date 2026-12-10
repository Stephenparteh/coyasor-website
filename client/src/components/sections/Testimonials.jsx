import { useState } from 'react'
import { testimonials, testimonialsSection } from '../../data/testimonials'
import Avatar from '../ui/Avatar'
import { CarouselArrow, CarouselDots } from '../ui/CarouselControls'
import SectionHeading from '../ui/SectionHeading'
import './Testimonials.css'

export default function Testimonials() {
  const [index, setIndex] = useState(0)
  const count = testimonials.length
  const go = (next) => setIndex((next + count) % count)
  const { name, role, quote, photo } = testimonials[index]

  return (
    <section className="section section-gray" aria-labelledby="testimonials-heading">
      <div className="container">
        <SectionHeading {...testimonialsSection} id="testimonials-heading" />
        <div className="testimonials" aria-roledescription="carousel">
          <CarouselArrow direction="prev" onClick={() => go(index - 1)} />
          <figure className="card testimonial" aria-live="polite">
            <Avatar name={name} photo={photo} size="5rem" />
            {/* Scrolls if a quote is long, so the card height never changes. */}
            <blockquote key={name} tabIndex={0}>
              <p>“{quote}”</p>
            </blockquote>
            <figcaption>
              <strong>{name}</strong>
              <span>{role}</span>
            </figcaption>
          </figure>
          <CarouselArrow direction="next" onClick={() => go(index + 1)} />
          <CarouselDots count={count} index={index} onSelect={setIndex} />
        </div>
      </div>
    </section>
  )
}
