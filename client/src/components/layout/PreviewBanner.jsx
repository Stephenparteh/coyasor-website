import { useState } from 'react'
import { previewBanner, showPreviewBanner } from '../../data/site'
import Icon from '../ui/Icon'
import './PreviewBanner.css'

// Slim notice above the navbar. Set showPreviewBanner to false in data/site.js at launch.
export default function PreviewBanner() {
  const [dismissed, setDismissed] = useState(false)
  if (!showPreviewBanner || dismissed) return null
  return (
    <div className="preview-banner" role="note">
      <p>{previewBanner}</p>
      <button type="button" aria-label="Dismiss preview notice" onClick={() => setDismissed(true)}>
        <Icon name="close" size={16} />
      </button>
    </div>
  )
}
