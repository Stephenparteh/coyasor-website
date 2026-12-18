import { photos } from './images'
import { themes } from './themes'

export const focusSection = {
  heading: 'Our Focus',
}

// Card photos are separate from the theme banners and galleries.
const cardImages = {
  diplomacy: photos.focusDiplomacy,
  democracy: photos.focusDemocracy,
  'climate-change': photos.focusClimate, // TODO: replace with a climate photo from the client
  empowerment: photos.focusEmpowerment,
}

export const focusAreas = themes.map(({ slug, title, path }) => ({ title, to: path, image: cardImages[slug] }))
