import { useState } from 'react'
import { Link } from 'react-router'
import { whatWeDo } from '../../data/about'
import { themes } from '../../data/themes'
import SectionHeading from '../ui/SectionHeading'
import './WhatWeDo.css'

export default function WhatWeDo() {
  const { heading, linkLabel } = whatWeDo
  const [active, setActive] = useState(0)
  const theme = themes[active]
  const image = typeof theme.image === 'string' ? { src: theme.image } : theme.image

  return (
    <section className="section section-gray" aria-labelledby="what-we-do-heading">
      <div className="container">
        <SectionHeading heading={heading} id="what-we-do-heading" />

        <div className="what-layout">
          <div className="what-list" role="tablist" aria-orientation="vertical">
            {themes.map((item, index) => (
              <button
                key={item.slug}
                type="button"
                role="tab"
                id={`what-tab-${item.slug}`}
                aria-selected={index === active}
                aria-controls="what-panel"
                className={`what-tab${index === active ? ' is-active' : ''}`}
                onClick={() => setActive(index)}
              >
                {item.title}
              </button>
            ))}
          </div>

          <div
            className="what-panel"
            id="what-panel"
            role="tabpanel"
            aria-labelledby={`what-tab-${theme.slug}`}
          >
            <div className="what-photo">
              {image?.src && (
                <img
                  src={image.src}
                  alt={image.alt ?? ''}
                  style={{ objectPosition: image.position ?? '50% 40%' }}
                  loading="lazy"
                />
              )}
            </div>
            <div className="what-body">
              <h3>{theme.title}</h3>
              <p>{theme.subtitle}</p>
              <Link className="what-link" to={theme.path}>
                {linkLabel}
                <span className="sr-only"> about {theme.title}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}