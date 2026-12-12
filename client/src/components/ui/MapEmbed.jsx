import { site } from '../../data/site'
import './MapEmbed.css'

// Google Maps embed by address search (no API key needed).
export default function MapEmbed() {
  const src = `https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`
  return (
    <iframe
      className="map"
      title={`Map showing ${site.mapQuery}`}
      src={src}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  )
}
