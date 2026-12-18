import './SectionHeading.css'

export default function SectionHeading({ heading, id, align = 'center' }) {
  return (
    <div className={`section-heading section-heading-${align}`}>
      <h2 id={id}>{heading}</h2>
    </div>
  )
}
