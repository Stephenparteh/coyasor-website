import { events, eventsSection } from '../../data/events'
import SectionHeading from '../ui/SectionHeading'
import './Events.css'

export default function Events() {
  return (
    <section className="section section-gray" aria-labelledby="events-heading">
      <div className="container">
        <SectionHeading {...eventsSection} id="events-heading" />
        <div className="grid grid-2 events-grid">
          {events.map((event) => (
            <article key={event.id} className="card">
              <img className="card-image" src={event.image.src} alt={event.image.alt} loading="lazy" />
              <div className="card-body">
                <h3>{event.title}</h3>
                <dl className="event-meta">
                  <dt>Date:</dt>
                  <dd>{event.date}</dd>
                  <dt>Location:</dt>
                  <dd>{event.location}</dd>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
