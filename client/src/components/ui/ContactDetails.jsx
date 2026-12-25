import { useSite } from '../../hooks/useSiteSettings'
import Icon from './Icon'
import './ContactDetails.css'

export default function ContactDetails() {
  const site = useSite()
  return (
    <ul className="contact-details">
      <li>
        <Icon name="pin" size={20} />
        <address>{site.address}</address>
      </li>
      {site.phones.map((phone) => (
        <li key={phone}>
          <Icon name="phone" size={20} />
          <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>
        </li>
      ))}
      <li>
        <Icon name="mail" size={20} />
        <a href={`mailto:${site.email}`}>{site.email}</a>
      </li>
    </ul>
  )
}
