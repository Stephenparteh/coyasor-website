import { themes } from './themes'

export const site = {
  name: 'COYASOR',
  logo: { src: '/images/logo.png', alt: 'COYASOR Liberia, Inc.' },
  address:
    'Jamaica Road, Adjacent R.P.M. Ministries, Bush-rod Island, P.O. Box 3704, 1000 Monrovia, 10 Liberia',
  phones: ['+231 880956907', '+231 776533539'],
  email: 'info@coyasor.org',
  mapQuery: 'Jamaica Road, Bush-rod Island, Monrovia, Liberia',
  copyright: '© 2026 COYASOR | Website by Stephen Parteh',
}

// Preview switches. Turn a section on when it has real content; remove the banner at launch.
export const showPreviewBanner = true
export const showTestimonials = false // TODO: needs real quotes
export const showPartners = false // TODO: needs real partner logos and names

export const previewBanner = 'Preview version: photos and text are still being added'

export const thematicLinks = themes.map(({ title, path }) => ({ label: title, to: path }))

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about', children: [
      { label: 'Overview', to: '/overview' },
      { label: 'Team', to: '/team' },
    ] },
  { label: 'Thematic Areas', to: '/thematic-areas', children: thematicLinks },
  { label: 'Programs', to: '/programs' },
  { label: 'Contact', to: '/contact' },
]

export const donateLink = { label: 'Donate', to: '/payment' }

export const footer = {
  quickLinksHeading: 'Quick Links',
  contactHeading: 'Contact Us',
  // Team lives under the About dropdown in the nav, so it is listed here explicitly
  quickLinks: [
    ...navLinks.map(({ label, to }) => ({ label, to })),
    { label: 'Team', to: '/team' },
    donateLink,
  ],
}
