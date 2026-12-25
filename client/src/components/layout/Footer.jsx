import { Link } from 'react-router'
import { footer } from '../../data/site'
import { useSite } from '../../hooks/useSiteSettings'
import Icon from '../ui/Icon'
import './Footer.css'

export default function Footer() {
  const site = useSite()
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-logo-tile">
            <img className="footer-logo" src={site.logo.src} alt={site.logo.alt} width="141" height="100" />
          </div>
          <address>{site.address}</address>
        </div>
        <nav aria-label="Footer">
          <h2>{footer.quickLinksHeading}</h2>
          <ul>
            {footer.quickLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>{footer.contactHeading}</h2>
          <ul>
            {site.phones.map((phone) => (
              <li key={phone}>
                <Icon name="phone" size={18} />
                <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>
              </li>
            ))}
            <li>
              <Icon name="mail" size={18} />
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
          </ul>
        </div>
      </div>

      <p className="container footer-copy">{site.copyright}</p>
    </footer>
  )
}