import Photo from './Photo'
import './PageHeader.css'

// The banner crops hard, so each photo carries its own headerPosition to keep faces in view.
export default function PageHeader({ title, subtitle, image, navyOverlay = false }) {
  return (
    <header className={`page-header${navyOverlay ? ' page-header-navy' : ''}`}>
      <Photo image={image} position={image.headerPosition} eager />
      <div className="container">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </header>
  )
}
