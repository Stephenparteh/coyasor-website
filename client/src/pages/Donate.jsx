import { useRef, useState } from 'react'
import { Link } from 'react-router'
import usePageMeta from '../hooks/usePageMeta'
import { pages } from '../data/pages'
import { donateAppeal } from '../data/donate'
import { usePaymentInstructions } from '../hooks/useSiteSettings'
import PageHeader from '../components/ui/PageHeader'
import Photo from '../components/ui/Photo'
import './Donate.css'

const icons = {
  mobile: (
    <>
      <path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5z" />
      <path d="M11 4h2" />
      <path d="M12 17v.01" />
    </>
  ),
  bank: (
    <>
      <path d="M3 21h18" />
      <path d="M3 10h18" />
      <path d="M5 6l7-3 7 3" />
      <path d="M4 10v11" />
      <path d="M20 10v11" />
      <path d="M8 14v3" />
      <path d="M12 14v3" />
      <path d="M16 14v3" />
    </>
  ),
  wallet: (
    <>
      <path d="M17 8V5a1 1 0 0 0-1-1H6a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V6" />
      <path d="M20 12v4h-4a2 2 0 0 1 0-4h4" />
    </>
  ),
}

function CopyButton({ text, label }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the value stays visible, so people can copy it by hand.
    }
  }

  return (
    <button type="button" className="copy-btn" onClick={copy} aria-label={`Copy ${label}`} aria-live="polite">
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

export default function Donate() {
  const page = pages.donate
  usePageMeta(page)
  const { heading, intro, methods, pendingLabel, contactLabel } = usePaymentInstructions()
  const [active, setActive] = useState(0)
  const tabRefs = useRef([])
  const method = methods[active]

  const onKeyDown = (event) => {
    const last = methods.length - 1
    let next = null
    if (event.key === 'ArrowRight') next = active === last ? 0 : active + 1
    if (event.key === 'ArrowLeft') next = active === 0 ? last : active - 1
    if (next === null) return
    event.preventDefault()
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <>
      <PageHeader title={page.heading} subtitle={page.subtitle} image={page.image} />
      <section className="section" aria-label="Donate">
        <div className="container donate-layout">
          <div className="donate-appeal">
            <h2>{donateAppeal.heading}</h2>
            {donateAppeal.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <div className="donate-photo">
              <Photo image={donateAppeal.image} />
            </div>
          </div>

          <div className="donate-give">
            <h2>{heading}</h2>
            <p>{intro}</p>

            <div className="give-tabs" role="tablist" aria-label={heading} onKeyDown={onKeyDown}>
              {methods.map((item, index) => (
                <button
                  key={item.title}
                  ref={(el) => {
                    tabRefs.current[index] = el
                  }}
                  type="button"
                  role="tab"
                  id={`give-tab-${index}`}
                  aria-selected={index === active}
                  aria-controls="give-panel"
                  tabIndex={index === active ? 0 : -1}
                  className={`give-tab${index === active ? ' is-active' : ''}`}
                  onClick={() => setActive(index)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {icons[item.icon] ?? icons.wallet}
                  </svg>
                  <span>{item.title}</span>
                </button>
              ))}
            </div>

            <div className="give-panel" id="give-panel" role="tabpanel" aria-labelledby={`give-tab-${active}`}>
              <ul className="give-list">
                {method.details.map(({ label, value }) => (
                  <li key={label}>
                    <div>
                      <span className="give-label">{label}</span>
                      <span className={`give-value${value ? '' : ' is-pending'}`}>{value ?? pendingLabel}</span>
                    </div>
                    {value && <CopyButton text={value} label={label} />}
                  </li>
                ))}
              </ul>
            </div>

            <Link className="btn btn-primary" to="/contact">
              {contactLabel}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}