import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { donateLink, navLinks, site } from '../../data/site'
import Icon from '../ui/Icon'
import './Navbar.css'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const closeAll = () => {
    setMenuOpen(false)
    setDropdownOpen(false)
  }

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
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setDropdownOpen(true)}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && setDropdownOpen(false)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) setDropdownOpen(false)
                  }}
                >
                  <div className="navbar-dropdown-head">
                    <NavLink to={link.to} className="navbar-link" onClick={closeAll}>
                      {link.label}
                    </NavLink>
                    <button
                      type="button"
                      className="navbar-caret"
                      aria-expanded={dropdownOpen}
                      aria-label={`${link.label} submenu`}
                      // A mouse click keeps the hover-opened menu open; touch and keyboard toggle it.
                      onClick={(e) =>
                        setDropdownOpen((open) => e.nativeEvent.pointerType === 'mouse' || !open)
                      }
                    >
                      <Icon name="chevronDown" size={16} />
                    </button>
                  </div>
                  <ul className={`navbar-submenu ${dropdownOpen ? 'is-open' : ''}`}>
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
          <Link to={donateLink.to} className="btn btn-primary navbar-donate" onClick={closeAll}>
            {donateLink.label}
          </Link>
        </nav>
      </div>
    </header>
  )
}
