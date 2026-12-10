import { visionMission } from '../../data/about'
import SectionHeading from '../ui/SectionHeading'
import './VisionMission.css'

export default function VisionMission() {
  return (
    <section className="section section-gray" aria-label="Vision and mission">
      <div className="container vision-grid">
        {visionMission.map((item) => (
          <article key={item.eyebrow} className="card vision-card">
            <SectionHeading eyebrow={item.eyebrow} heading={item.heading} align="left" />
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
