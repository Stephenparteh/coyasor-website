import './PageHeader.css'

export default function PageHeader({ title, subtitle, image }) {
  return (
    <header className="page-header">
      <img src={image.src} alt="" />
      <div className="container">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </header>
  )
}
