import { useEffect, useState } from 'react'
import { api } from '../lib/api'

// Gallery images for one thematic section. `fallback` is the page's built-in list, used until the API answers
// and whenever the API is unreachable or has no images for that section.
export default function useGallery(section, fallback) {
  const [images, setImages] = useState(null)
  useEffect(() => {
    let live = true
    api
      .get(`/api/gallery?section=${encodeURIComponent(section)}`)
      .then((data) => live && setImages(data.images.map((i) => ({ src: i.image, alt: i.alt, caption: i.caption, position: '50% 50%' }))))
      .catch(() => {})
    return () => { live = false }
  }, [section])
  return images && images.length ? images : fallback
}
