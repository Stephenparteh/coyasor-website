import { visionMission } from '../../data/about'
import './VisionMission.css'

export default function VisionMission() {
  return (
    <section aria-label="Vision and mission">
      {visionMission.map((item, index) => (
        <article
          key={item.heading}
          className={`vm-band ${index % 2 === 0 ? 'vm-dark' : 'vm-light'}`}
        >
          <div className="container vm-inner">
            <div className="vm-title">
              <h2>{item.heading}</h2>
            </div>
            <p>{item.text}</p>
          </div>
        </article>
      ))}
    </section>
  )
}