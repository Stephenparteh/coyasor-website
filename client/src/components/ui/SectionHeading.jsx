import './SectionHeading.css'

export default function SectionHeading({ eyebrow, heading, id, align = 'center' }) {
  return (
    <div className={`section-heading section-heading-${align}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id}>{heading}</h2>
    </div>
  )
}
