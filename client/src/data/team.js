import { photos } from './images'

export const teamSection = {
  eyebrow: 'Our Team',
  heading: 'Meet Our Team',
  link: { label: 'Meet the full team', to: '/team' },
  previewCount: 3,
  image: photos.membersLawn,
}

// photo: path under /public (initials are shown while empty).
// socials: an icon renders only when its URL is filled in.
const noSocials = { facebook: '', twitter: '', linkedin: '' }

export const team = [
  {
    name: 'Samuka F. Amos',
    role: 'Founder & Executive Director (FED)',
    photo: '', // TODO: portrait
    socials: { ...noSocials }, // TODO
  },
  {
    name: 'Theophilus Amoo',
    role: 'Admin & Finance Officer',
    photo: '', // TODO: portrait
    socials: { ...noSocials }, // TODO
  },
  {
    name: 'Abraham G. Shannon',
    role: 'Program Director',
    photo: '', // TODO: portrait
    socials: { ...noSocials }, // TODO
  },
]
