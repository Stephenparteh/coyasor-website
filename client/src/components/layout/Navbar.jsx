import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { donateLink, navLinks, site } from '../../data/site'
import Icon from '../ui/Icon'
import './Navbar.css'

// TODO: move these into /client/src/data/site.js (contact + socials) so a CMS can edit them.
const TOPBAR = {
  phone: '+231 880956907',
  email: 'info@coyasor.org',
}
// Social links render only when a real URL exists. Shape: [{ label: 'Facebook', url: 'https://...' }]
const SOCIALS = (site.socials ?? []).filter((s) => s.url)

// One-line descriptions for the Thematic Areas cards (taken from the mission text).
// A child link in site.js can override this with its own `description`.
const DESCRIPTIONS = {
  diplomacy: 'Preparing young people to lead as diplomats.',
  democracy: 'Advancing democratic values and good governance.',
  climate: 'Addressing the challenges posed by climate change.',
  empower: 'Social and economic empowerment for young people.',
}

const MOBILE_QUERY = '(max-width: 959.98px)'
const isMobile = () => window.matchMedia(MOBILE_QUERY).matches

function keyFor(child) {
  const label = child.label.toLowerCase()
  return Object.keys(DESCRIPTIONS).find((k) => label.includes(k))
}
const describe = (child) => child.description ?? DESCRIPTIONS[keyFor(child)] ?? null

function Svg({ children, size = 18, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

const PhoneIcon = (p) => (
  <Svg size={14} {...p}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </Svg>
)
const MailIcon = (p) => (
  <Svg size={14} {...p}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </Svg>
)
const HeartIcon = (p) => (
  <Svg size={16} {...p}>
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </Svg>
)
const GlobeIcon = () => (
  <Svg>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </Svg>
)
const LandmarkIcon = () => (
  <Svg>
    <path d="M3 22h18" />
    <path d="M6 18v-7M10 18v-7M14 18v-7M18 18v-7" />
    <path d="M12 2 20 7H4z" />
  </Svg>
)
const LeafIcon = () => (
  <Svg>
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
  </Svg>
)
const UsersIcon = () => (
  <Svg>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </Svg>
)
const CARD_ICONS = { diplomacy: GlobeIcon, democracy: LandmarkIcon, climate: LeafIcon, empower: UsersIcon }

export default function Navbar() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [openKey, setOpenKey] = useState(null) // `to` of the open dropdown
  const [lastPath, setLastPath] = useState(pathname)
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 20)
  const navRef = useRef(null)
  const toggleRef = useRef(null)

  // Close the menu whenever the route changes (including browser back/forward).
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setMenuOpen(false)
    setOpenKey(null)
  }

  const closeAll = () => {
    setMenuOpen(false)
    setOpenKey(null)
  }
  const closeAndRefocus = () => {
    closeAll()
    toggleRef.current?.focus()
  }

  // A parent item is active on its own page and on any of its children's pages.
  const isGroupActive = (link) => [link, ...link.children].some((l) => l.to === pathname)

  // Shrink the bar and add a shadow after the page is scrolled a little.
  useEffect(() => {
    let ticking = false
    const update = () => {
      setScrolled(window.scrollY > 20)
      ticking = false
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Mobile drawer: lock page scroll, move focus inside, and close if the screen grows.
  useEffect(() => {
    if (!menuOpen) return undefined
    const mq = window.matchMedia(MOBILE_QUERY)
    if (!mq.matches) return undefined
    document.body.classList.add('nav-locked')
    navRef.current?.querySelector('.navbar-close')?.focus()
    const onChange = (e) => {
      if (!e.matches) {
        setMenuOpen(false)
        setOpenKey(null)
      }
    }
    mq.addEventListener('change', onChange)
    return () => {
      document.body.classList.remove('nav-locked')
      mq.removeEventListener('change', onChange)
    }
  }, [menuOpen])

  // Keep Tab inside the open drawer.
  const trapFocus = (e) => {
    if (e.key !== 'Tab' || !menuOpen || !isMobile()) return
    const items = [...navRef.current.querySelectorAll('a[href], button:not([disabled])')].filter(
      (el) => el.offsetParent !== null,
    )
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <>
      <div className="topbar">
        <div className="container topbar-inner">
          <div className="topbar-contact">
            <a href={`tel:${TOPBAR.phone.replace(/\s/g, '')}`}>
              <PhoneIcon /> {TOPBAR.phone}
            </a>
            <a href={`mailto:${TOPBAR.email}`}>
              <MailIcon /> {TOPBAR.email}
            </a>
          </div>
          {SOCIALS.length > 0 && (
            <ul className="topbar-social">
              {SOCIALS.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <header
        className="navbar"
        data-scrolled={scrolled}
        onKeyDown={(e) => {
          if (e.key === 'Escape') (menuOpen ? closeAndRefocus : closeAll)()
        }}
      >
        <div className="navbar-bar">
          <div className="container navbar-inner">
            <Link to="/" className="navbar-logo" onClick={closeAll}>
              <img src={site.logo.src} alt={site.logo.alt} width="85" height="60" />
            </Link>

            <button
              ref={toggleRef}
              type="button"
              className="navbar-toggle"
              aria-expanded={menuOpen}
              aria-controls="main-nav"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} />
            </button>

            {menuOpen && <div className="navbar-backdrop" onClick={closeAndRefocus} aria-hidden="true" />}

            <nav
              id="main-nav"
              ref={navRef}
              className={`navbar-nav ${menuOpen ? 'is-open' : ''}`}
              aria-label="Main"
              onKeyDown={trapFocus}
            >
              <div className="navbar-drawer-head">
                <span>Menu</span>
                <button type="button" className="navbar-close" aria-label="Close menu" onClick={closeAndRefocus}>
                  <Icon name="close" />
                </button>
              </div>

              <ul className="navbar-list">
                {navLinks.map((link) => {
                  if (!link.children) {
                    return (
                      <li key={link.to}>
                        <NavLink to={link.to} className="navbar-link" onClick={closeAll} end={link.to === '/'}>
                          {link.label}
                        </NavLink>
                      </li>
                    )
                  }
                  const rich = link.children.some((c) => describe(c))
                  return (
                    <li
                      key={link.to}
                      className="navbar-dropdown"
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpenKey(link.to)}
                      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpenKey(null)}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget)) setOpenKey(null)
                      }}
                    >
                      <div className="navbar-dropdown-head">
                        <NavLink
                          to={link.to}
                          end
                          className={({ isActive }) =>
                            `navbar-link ${isActive || isGroupActive(link) ? 'active' : ''}`
                          }
                          aria-current={isGroupActive(link) ? 'page' : undefined}
                          onClick={closeAll}
                        >
                          {link.label}
                        </NavLink>
                        <button
                          type="button"
                          className="navbar-caret"
                          aria-expanded={openKey === link.to}
                          aria-label={`${link.label} submenu`}
                          // A mouse click keeps the hover-opened menu open; touch and keyboard toggle it.
                          onClick={(e) =>
                            setOpenKey((key) =>
                              e.nativeEvent.pointerType === 'mouse' || key !== link.to ? link.to : null,
                            )
                          }
                        >
                          <Icon name="chevronDown" size={16} />
                        </button>
                      </div>
                      <ul
                        className={`navbar-submenu ${rich ? 'navbar-submenu--cards' : ''} ${
                          openKey === link.to ? 'is-open' : ''
                        }`}
                      >
                        {link.children.map((child) => {
                          const desc = describe(child)
                          const CardIcon = CARD_ICONS[keyFor(child)] ?? UsersIcon
                          return (
                            <li key={child.to}>
                              <NavLink to={child.to} className="navbar-sublink" onClick={closeAll}>
                                {rich && (
                                  <span className="navbar-sublink-icon">
                                    <CardIcon />
                                  </span>
                                )}
                                <span className="navbar-sublink-text">
                                  <span className="navbar-sublink-title">{child.label}</span>
                                  {desc && <span className="navbar-sublink-desc">{desc}</span>}
                                </span>
                              </NavLink>
                            </li>
                          )
                        })}
                      </ul>
                    </li>
                  )
                })}
              </ul>

              <NavLink to={donateLink.to} className="btn btn-primary navbar-donate" onClick={closeAll}>
                <HeartIcon />
                {donateLink.label}
              </NavLink>

              <div className="navbar-drawer-contact">
                <a href={`tel:${TOPBAR.phone.replace(/\s/g, '')}`}>
                  <PhoneIcon /> {TOPBAR.phone}
                </a>
                <a href={`mailto:${TOPBAR.email}`}>
                  <MailIcon /> {TOPBAR.email}
                </a>
              </div>
            </nav>
          </div>
        </div>
      </header>
    </>
  )
}