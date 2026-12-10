import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { heroActions, heroSlides } from '../../data/hero'
import { CarouselArrow, CarouselDots } from '../ui/CarouselControls'
import Icon from '../ui/Icon'
import './Hero.css'

const INTERVAL_MS = 8000
const slides = heroSlides.slice(0, 3)

export default function Hero() {
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [stopped, setStopped] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const playing = !stopped && !hovered && !focused && slides.length > 1

  const go = (next) => setIndex((next + slides.length) % slides.length)

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), INTERVAL_MS)
    return () => clearTimeout(timer)
  }, [playing, index])

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Highlights"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      // Pause for keyboard users only, so clicking an arrow doesn't stop the slides for good.
      onFocus={(e) => setFocused(e.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
    >
      <div aria-live={playing ? 'off' : 'polite'}>
        {slides.map((slide, i) => {
          const Title = i === 0 ? 'h1' : 'h2'
          return (
            <div
              key={slide.id}
              className={`hero-slide ${i === index ? 'is-active' : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              inert={i !== index}
            >
              <img src={slide.image.src} alt={slide.image.alt} />
              <div className="container hero-content">
                <Title className="hero-title">{slide.title}</Title>
                <p className="hero-subtitle">{slide.subtitle}</p>
                <div className="hero-actions">
                  <Link className="btn btn-primary" to={heroActions.primary.to}>
                    {heroActions.primary.label}
                  </Link>
                  <Link className="btn btn-outline" to={slide.learnMoreTo}>
                    {heroActions.secondaryLabel}
                  </Link>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <CarouselArrow direction="prev" onClick={() => go(index - 1)} />
      <CarouselArrow direction="next" onClick={() => go(index + 1)} />

      <div className="hero-footer">
        <CarouselDots count={slides.length} index={index} onSelect={go} />
        <button
          type="button"
          className="hero-pause"
          aria-label={stopped ? 'Play slideshow' : 'Pause slideshow'}
          onClick={() => setStopped((s) => !s)}
        >
          <Icon name={stopped ? 'play' : 'pause'} size={16} />
        </button>
      </div>
    </section>
  )
}
