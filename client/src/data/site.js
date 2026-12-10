export const site = {
  name: 'COYASOR',
  logo: { src: '/images/logo.png', alt: 'COYASOR Liberia, Inc.' },
  address:
    'Jamaica Road, Adjacent R.P.M. Ministries, Bush-rod Island, P.O. Box 3704, 1000 Monrovia, 10 Liberia',
  phones: ['+231 880956907', '+231 776533539'],
  email: 'info@coyasor.org',
  copyright: '© 2026 COYASOR | Website by Stephen Parteh',
}

export const thematicLinks = [
  { label: 'Youth Diplomacy', to: '/diplomacy' },
  { label: 'Democracy & Accountability', to: '/democracy' },
  { label: 'Climate Change', to: '/climate-change' },
  { label: 'Empowerment', to: '/empowerment' },
]

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Thematic Areas', to: '/thematic-areas', children: thematicLinks },
  { label: 'Programs', to: '/programs' },
  { label: 'Team', to: '/team' },
  { label: 'Contact', to: '/contact' },
]

export const donateLink = { label: 'Donate', to: '/donate' }

export const footer = {
  quickLinksHeading: 'Quick Links',
  contactHeading: 'Contact Us',
  quickLinks: [...navLinks.map(({ label, to }) => ({ label, to })), donateLink],
}
