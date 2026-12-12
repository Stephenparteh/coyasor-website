import { useRef, useState } from 'react'
import { CarouselArrow, CarouselDots } from './CarouselControls'
import './ImageCarousel.css'

const SWIPE_PX = 40

// Gallery: every slide is 16:9 with object-fit: cover, stacked in one frame so no gaps appear.
export default function ImageCarousel({ images, label = 'Photo gallery' }) {
  const [index, setIndex] = useState(0)
  const touchStart = useRef(null)
  const go = (next) => setIndex((next + images.length) % images.length)

  const onTouchEnd = (e) => {
    if (touchStart.current === null) return
    const dx = e.changedTouches[0].clientX - touchStart.current
    touchStart.current = null
    if (Math.abs(dx) > SWIPE_PX) go(index + (dx < 0 ? 1 : -1))
  }

  return (
    <div
      className="gallery"
      aria-roledescription="carousel"
      aria-label={label}
      onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
      onTouchEnd={onTouchEnd}
    >
      <div aria-live="polite">
        {images.map((image, i) => (
          <img
            key={i}
            className={`gallery-slide ${i === index ? 'is-active' : ''}`}
            src={image.src}
            alt={image.alt}
            loading={i === 0 ? 'eager' : 'lazy'}
            draggable="false"
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${images.length}`}
            aria-hidden={i !== index}
          />
        ))}
      </div>
      {images.length > 1 && (
        <>
          <CarouselArrow direction="prev" onClick={() => go(index - 1)} />
          <CarouselArrow direction="next" onClick={() => go(index + 1)} />
          <CarouselDots count={images.length} index={index} onSelect={setIndex} />
        </>
      )}
    </div>
  )
}
