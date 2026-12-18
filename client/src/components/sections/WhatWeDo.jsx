import { Link } from 'react-router'
import { whatWeDo } from '../../data/about'
import { themes } from '../../data/themes'
import SectionHeading from '../ui/SectionHeading'
import './WhatWeDo.css'

export default function WhatWeDo() {
  const { heading, linkLabel } = whatWeDo
  return (
    <section className="section section-gray" aria-labelledby="what-we-do-heading">
      <div className="container">
        <SectionHeading heading={heading} id="what-we-do-heading" />
        <div className="grid grid-2">
          {themes.map((theme) => (
            <article key={theme.slug} className="card card-body what-card">
              <h3>{theme.title}</h3>
              <p>{theme.subtitle}</p>
              <Link className="what-link" to={theme.path}>
                {linkLabel} <span aria-hidden="true">→</span>
                <span className="sr-only"> about {theme.title}</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
