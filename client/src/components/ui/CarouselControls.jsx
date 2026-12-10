import Icon from './Icon'
import './CarouselControls.css'

export function CarouselArrow({ direction, onClick }) {
  const prev = direction === 'prev'
  return (
    <button
      type="button"
      className={`carousel-arrow carousel-arrow-${direction}`}
      aria-label={prev ? 'Previous slide' : 'Next slide'}
      onClick={onClick}
    >
      <Icon name={prev ? 'chevronLeft' : 'chevronRight'} />
    </button>
  )
}

export function CarouselDots({ count, index, onSelect }) {
  return (
    <div className="carousel-dots">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          className="carousel-dot"
          aria-label={`Go to slide ${i + 1}`}
          aria-current={i === index}
          onClick={() => onSelect(i)}
        />
      ))}
    </div>
  )
}
