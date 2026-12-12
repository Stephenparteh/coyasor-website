import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { donateLink, navLinks, site } from '../../data/site'
import Icon from '../ui/Icon'
import './Navbar.css'

export default function Navbar() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [openKey, setOpenKey] = useState(null) // `to` of the open dropdown

  const closeAll = () => {
    setMenuOpen(false)
    setOpenKey(null)
  }

  // A parent item is active on its own page and on any of its children's pages.
  const isGroupActive = (link) => [link, ...link.children].some((l) => l.to === pathname)

  return (
    <header className="navbar" onKeyDown={(e) => e.key === 'Escape' && closeAll()}>
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo" onClick={closeAll}>
          <img src={site.logo.src} alt={site.logo.alt} width="85" height="60" />
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>

        <nav id="main-nav" className={`navbar-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main">
          <ul className="navbar-list">
            {navLinks.map((link) =>
              link.children ? (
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
                  <ul className={`navbar-submenu ${openKey === link.to ? 'is-open' : ''}`}>
                    {link.children.map((child) => (
                      <li key={child.to}>
                        <NavLink to={child.to} className="navbar-link" onClick={closeAll}>
                          {child.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={link.to}>
                  <NavLink to={link.to} className="navbar-link" onClick={closeAll} end={link.to === '/'}>
                    {link.label}
                  </NavLink>
                </li>
              ),
            )}
          </ul>
          <NavLink to={donateLink.to} className="btn btn-primary navbar-donate" onClick={closeAll}>
            {donateLink.label}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
