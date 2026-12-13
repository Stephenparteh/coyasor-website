export const hero = {
  headline: 'Young leaders building a better Liberia and Africa',
  subline:
    'COYASOR trains and connects young people in diplomacy, democracy, climate action and empowerment.',
  primary: { label: 'Apply to a program', to: '/programs' },
  secondary: { label: 'Learn more', to: '/about' },
  // Decorative background. The WebP is exported from coyasor-hands-circle.jpg (1920px wide).
  background: { src: '/images/coyasor-hands-circle.webp', alt: '' },
}

// Mosaic tiles in order: the tall tile first, then the two small ones.
// position: CSS object-position, set per photo so faces stay visible when cropped.
// width/height: the file's real pixel size, so the browser can reserve space.
export const heroPhotos = [
  {
    src: '/images/rr4.jpg', // TODO: replace with final photo
    alt: 'Organizers seated in front of delegates at the Thinkers Youth Summit',
    width: 1600,
    height: 757,
    position: '50% 30%',
    caption: 'Youth Diplomacy',
    to: '/diplomacy',
  },
  {
    src: '/images/de1-768x512.jpg', // TODO: replace with final photo
    alt: 'A speaker with a microphone at a training on voter information and election observation',
    width: 768,
    height: 512,
    position: '40% 35%',
    caption: 'Democracy',
    to: '/democracy',
  },
  {
    src: '/images/H3-1024x768.jpg', // TODO: replace with final photo (a climate activity)
    alt: 'COYASOR members in matching T-shirts gathered on a lawn among trees',
    width: 1024,
    height: 768,
    position: '50% 40%',
    caption: 'Climate Change',
    to: '/climate-change',
  },
]
